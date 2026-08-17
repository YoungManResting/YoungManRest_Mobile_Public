import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import type { NativeAd } from 'react-native-google-mobile-ads';

import { NATIVE_AD_UNIT_ID } from './admob';
import { acquireNativeAd, NATIVE_AD_MAX_AGE_MS, preloadNativeAd } from './native-ad-cache';
import { isNoFillError } from './native-ad-request';

/**
 * 네이티브 광고 1슬롯의 로딩·교체·해제를 담당하는 훅.
 *
 * - 화면이 포커스될 때만 요청한다(탭 전환으로 가려진 화면에서 노출 없이 소모되는 것을 막는다).
 * - 이미 광고가 떠 있고 유효 시간이 지났다면 다음 포커스 시점에 새 광고로 교체한다.
 * - 교체된 광고와 언마운트 시점의 광고는 `destroy()` 로 네이티브 리소스를 해제한다.
 *   (새 광고가 커밋된 뒤 정리되도록 effect cleanup 을 사용한다)
 */

/** 미디에이션 체인을 과도하게 재호출하지 않는 지수형 재시도(최대 4회). */
const NATIVE_AD_RETRY_DELAYS_MS = [15_000, 30_000, 60_000, 120_000] as const;
const RETRY_JITTER_RATIO = 0.2;

const IS_SUPPORTED_PLATFORM = Platform.OS === 'ios' || Platform.OS === 'android';

type NativeAdEntry = {
  nativeAd: NativeAd;
  /** NativeAdView 를 새 광고로 강제 리마운트하기 위한 키 */
  renderKey: number;
  loadedAt: number;
};

export type UseNativeAdOptions = {
  /** 기본값: 플랫폼별 네이티브 광고 단위 ID (개발 빌드는 TestIds.NATIVE) */
  unitId?: string;
};

export type UseNativeAdResult = {
  nativeAd: NativeAd | null;
  renderKey: number;
};

export function useNativeAd({ unitId = NATIVE_AD_UNIT_ID }: UseNativeAdOptions = {}): UseNativeAdResult {
  const isFocused = useIsFocused();
  const [entry, setEntry] = useState<NativeAdEntry | null>(null);

  const shouldLoad = IS_SUPPORTED_PLATFORM && unitId.length > 0;

  const inFlightUnitIdsRef = useRef(new Set<string>());
  const isMountedRef = useRef(true);
  const isFocusedRef = useRef(isFocused);
  const unitIdRef = useRef(unitId);
  const renderKeyRef = useRef(0);
  const retryAttemptRef = useRef(0);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  isFocusedRef.current = isFocused;
  unitIdRef.current = unitId;

  const clearRetryTimer = useCallback(() => {
    if (retryTimerRef.current === null) return;
    clearTimeout(retryTimerRef.current);
    retryTimerRef.current = null;
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      clearRetryTimer();
    };
  }, [clearRetryTimer]);

  // 광고 교체 직후(새 entry 가 커밋된 뒤)와 언마운트 시 이전 광고 해제
  useEffect(
    () => () => {
      entry?.nativeAd.destroy();
    },
    [entry],
  );

  // 광고 단위가 바뀌면 기존 광고를 버린다 (마운트 시에는 이미 null 이라 무시된다)
  useEffect(() => {
    retryAttemptRef.current = 0;
    clearRetryTimer();
    setEntry(null);
  }, [clearRetryTimer, unitId]);

  useEffect(() => {
    if (isFocused) retryAttemptRef.current = 0;
    else clearRetryTimer();
  }, [clearRetryTimer, isFocused]);

  // 재시도 예약. requestNativeAd 내부에서 호출되므로 ref 로 순환 참조를 피한다.
  const scheduleRetryRef = useRef<() => void>(() => {});

  const requestNativeAd = useCallback(async () => {
    if (!shouldLoad || inFlightUnitIdsRef.current.has(unitId)) return;

    inFlightUnitIdsRef.current.add(unitId);
    clearRetryTimer();
    const requestedUnitId = unitId;

    try {
      const nextEntry = await acquireNativeAd(requestedUnitId);

      // 로딩 중 언마운트·화면 전환·광고 단위 변경 시 보이지 않을 광고는 즉시 해제한다.
      if (
        !isMountedRef.current ||
        !isFocusedRef.current ||
        unitIdRef.current !== requestedUnitId
      ) {
        nextEntry.nativeAd.destroy();
        return;
      }

      retryAttemptRef.current = 0;
      renderKeyRef.current += 1;
      setEntry({ ...nextEntry, renderKey: renderKeyRef.current });
      // 화면에 정상 인계된 뒤에만 다음 슬롯용 한 건을 채운다.
      void preloadNativeAd(requestedUnitId);
    } catch (error: unknown) {
      if (isNoFillError(error)) {
        if (__DEV__) console.info('[admob] 네이티브 광고 재고 없음', error);
      } else {
        console.warn('[admob] 네이티브 광고 로드 실패', error);
      }
      scheduleRetryRef.current();
    } finally {
      inFlightUnitIdsRef.current.delete(requestedUnitId);
    }
  }, [clearRetryTimer, shouldLoad, unitId]);

  scheduleRetryRef.current = () => {
    if (!isMountedRef.current || !isFocusedRef.current) return;
    const delay = NATIVE_AD_RETRY_DELAYS_MS[retryAttemptRef.current];
    if (delay === undefined) return;

    retryAttemptRef.current += 1;
    clearRetryTimer();
    const jitteredDelay = Math.round(delay * (1 + (Math.random() * 2 - 1) * RETRY_JITTER_RATIO));
    retryTimerRef.current = setTimeout(() => {
      retryTimerRef.current = null;
      if (!isMountedRef.current || !isFocusedRef.current) return;
      void requestNativeAd();
    }, jitteredDelay);
  };

  useEffect(() => {
    if (!shouldLoad || !isFocused) return;

    // 이미 표시 중인 광고가 충분히 최신이면 그대로 둔다
    if (entry !== null && Date.now() - entry.loadedAt < NATIVE_AD_MAX_AGE_MS) return;

    void requestNativeAd();
  }, [entry, isFocused, requestNativeAd, shouldLoad]);

  // 한 화면을 오래 열어 둔 경우에도 1시간을 넘기기 전에 자동 교체한다.
  useEffect(() => {
    if (!entry || !isFocused || !shouldLoad) return;

    const remainingMs = Math.max(0, NATIVE_AD_MAX_AGE_MS - (Date.now() - entry.loadedAt));
    const timer = setTimeout(() => {
      void requestNativeAd();
    }, remainingMs);

    return () => clearTimeout(timer);
  }, [entry, isFocused, requestNativeAd, shouldLoad]);

  return {
    nativeAd: entry?.nativeAd ?? null,
    renderKey: entry?.renderKey ?? 0,
  };
}
