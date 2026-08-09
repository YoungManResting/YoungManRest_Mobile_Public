import { useIsFocused } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Platform } from 'react-native';
import type { NativeAd } from 'react-native-google-mobile-ads';

import { NATIVE_AD_UNIT_ID } from './admob';
import { loadNativeAd } from './native-ad-request';

/**
 * 네이티브 광고 1슬롯의 로딩·교체·해제를 담당하는 훅.
 *
 * - 화면이 포커스될 때만 요청한다(탭 전환으로 가려진 화면에서 노출 없이 소모되는 것을 막는다).
 * - 이미 광고가 떠 있고 유효 시간이 지났다면 다음 포커스 시점에 새 광고로 교체한다.
 * - 교체된 광고와 언마운트 시점의 광고는 `destroy()` 로 네이티브 리소스를 해제한다.
 *   (새 광고가 커밋된 뒤 정리되도록 effect cleanup 을 사용한다)
 */

/** 이 시간이 지난 광고는 다음 포커스 때 새 광고로 교체한다 (AdMob 권장 갱신 주기는 60초 이상) */
const NATIVE_AD_STALE_AFTER_MS = 5 * 60 * 1000;

/** 로드 실패(주로 no-fill) 시 재시도 지연. 배열 길이만큼만 재시도한다. */
const NATIVE_AD_RETRY_DELAYS_MS = [5_000, 15_000, 45_000] as const;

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

  const inFlightRef = useRef(false);
  const isMountedRef = useRef(true);
  const renderKeyRef = useRef(0);
  const retryAttemptRef = useRef(0);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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

  // 재시도 예약. requestNativeAd 내부에서 호출되므로 ref 로 순환 참조를 피한다.
  const scheduleRetryRef = useRef<() => void>(() => {});

  const requestNativeAd = useCallback(async () => {
    if (!shouldLoad || inFlightRef.current) return;

    inFlightRef.current = true;
    clearRetryTimer();

    try {
      const nativeAd = await loadNativeAd(unitId);

      // 로딩 중 언마운트되었으면 즉시 해제
      if (!isMountedRef.current) {
        nativeAd.destroy();
        return;
      }

      retryAttemptRef.current = 0;
      renderKeyRef.current += 1;
      setEntry({ nativeAd, renderKey: renderKeyRef.current, loadedAt: Date.now() });
    } catch (error: unknown) {
      console.warn('[admob] 네이티브 광고 로드 실패', error);
      scheduleRetryRef.current();
    } finally {
      inFlightRef.current = false;
    }
  }, [clearRetryTimer, shouldLoad, unitId]);

  scheduleRetryRef.current = () => {
    const delay = NATIVE_AD_RETRY_DELAYS_MS[retryAttemptRef.current];
    if (delay === undefined) return;

    retryAttemptRef.current += 1;
    clearRetryTimer();
    retryTimerRef.current = setTimeout(() => {
      retryTimerRef.current = null;
      if (!isMountedRef.current) return;
      void requestNativeAd();
    }, delay);
  };

  useEffect(() => {
    if (!shouldLoad || !isFocused) return;

    // 이미 표시 중인 광고가 충분히 최신이면 그대로 둔다
    if (entry !== null && Date.now() - entry.loadedAt <= NATIVE_AD_STALE_AFTER_MS) return;

    void requestNativeAd();
  }, [entry, isFocused, requestNativeAd, shouldLoad]);

  return {
    nativeAd: entry?.nativeAd ?? null,
    renderKey: entry?.renderKey ?? 0,
  };
}
