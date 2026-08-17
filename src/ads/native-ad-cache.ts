import { Platform } from 'react-native';
import type { NativeAd } from 'react-native-google-mobile-ads';

import { loadNativeAd } from './native-ad-request';

/** Google의 1시간 네이티브 광고 캐시 제한보다 여유 있게 먼저 폐기한다. */
export const NATIVE_AD_MAX_AGE_MS = 55 * 60 * 1000;

const IS_SUPPORTED_PLATFORM = Platform.OS === 'ios' || Platform.OS === 'android';
const MAX_PRELOADED_ADS_PER_UNIT = 1;

export type NativeAdLease = {
  nativeAd: NativeAd;
  loadedAt: number;
};

const readyAds = new Map<string, NativeAdLease[]>();
const preloadRequests = new Map<string, Promise<boolean>>();
let cacheGeneration = 0;

function destroyExpiredAds(unitId: string, now = Date.now()): void {
  const entries = readyAds.get(unitId);
  if (!entries) return;

  const freshEntries: NativeAdLease[] = [];
  for (const entry of entries) {
    if (now - entry.loadedAt >= NATIVE_AD_MAX_AGE_MS) {
      entry.nativeAd.destroy();
    } else {
      freshEntries.push(entry);
    }
  }

  if (freshEntries.length > 0) readyAds.set(unitId, freshEntries);
  else readyAds.delete(unitId);
}

function takeReadyAd(unitId: string): NativeAdLease | null {
  destroyExpiredAds(unitId);
  const entries = readyAds.get(unitId);
  const entry = entries?.shift() ?? null;

  if (!entries || entries.length === 0) readyAds.delete(unitId);
  return entry;
}

/**
 * 광고 단위별로 표시되지 않은 광고 한 건만 미리 준비한다.
 * 같은 단위의 동시 프리로드는 하나로 합쳐 SDK/미디에이션 요청 폭주를 막는다.
 */
export function preloadNativeAd(unitId: string): Promise<boolean> {
  if (!IS_SUPPORTED_PLATFORM || unitId.length === 0) return Promise.resolve(false);

  destroyExpiredAds(unitId);
  if ((readyAds.get(unitId)?.length ?? 0) >= MAX_PRELOADED_ADS_PER_UNIT) {
    return Promise.resolve(true);
  }

  const existingRequest = preloadRequests.get(unitId);
  if (existingRequest) return existingRequest;

  const requestGeneration = cacheGeneration;
  const request = loadNativeAd(unitId)
    .then((nativeAd) => {
      if (requestGeneration !== cacheGeneration) {
        nativeAd.destroy();
        return false;
      }

      const entries = readyAds.get(unitId) ?? [];
      if (entries.length >= MAX_PRELOADED_ADS_PER_UNIT) {
        nativeAd.destroy();
        return true;
      }

      entries.push({ nativeAd, loadedAt: Date.now() });
      readyAds.set(unitId, entries);
      return true;
    })
    .catch((error: unknown) => {
      if (__DEV__) console.info('[admob] 네이티브 광고 프리로드 실패', error);
      return false;
    })
    .finally(() => {
      preloadRequests.delete(unitId);
    });

  preloadRequests.set(unitId, request);
  return request;
}

/**
 * 화면 슬롯이 소유할 광고 한 건을 인계한다. 반환된 광고는 호출자가 destroy 해야 한다.
 * 프리로드가 진행 중이면 먼저 기다려 그 결과를 사용한다.
 */
export async function acquireNativeAd(unitId: string): Promise<NativeAdLease> {
  let entry = takeReadyAd(unitId);

  if (!entry) {
    const preloading = preloadRequests.get(unitId);
    if (preloading) {
      await preloading;
      entry = takeReadyAd(unitId);
    }
  }

  if (!entry) {
    entry = { nativeAd: await loadNativeAd(unitId), loadedAt: Date.now() };
  }

  return entry;
}

/** 앱 루트/HMR 해제 시 아직 화면에 인계되지 않은 광고 리소스를 정리한다. */
export function clearPreloadedNativeAds(): void {
  cacheGeneration += 1;
  for (const entries of readyAds.values()) {
    for (const entry of entries) entry.nativeAd.destroy();
  }
  readyAds.clear();
}
