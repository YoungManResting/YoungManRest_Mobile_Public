import {
  NativeAd,
  NativeAdChoicesPlacement,
  NativeMediaAspectRatio,
  type NativeAdRequestOptions,
} from 'react-native-google-mobile-ads';

import { initializeAdMob } from './admob';

/**
 * 네이티브 광고 요청 옵션 및 로딩 헬퍼.
 *
 * - SDK 초기화(iOS ATT 포함)가 끝난 뒤에만 요청한다.
 * - 카드 레이아웃이 가로형 미디어를 기준으로 하므로 LANDSCAPE 를 선호하되,
 *   재고가 없으면(no-fill) 비율 제약을 풀고 한 번 더 시도한다.
 */

/** 모든 네이티브 광고 요청에 공통 적용되는 옵션 */
const BASE_NATIVE_AD_REQUEST_OPTIONS: NativeAdRequestOptions = {
  // AdChoices 는 카드 우측 상단에 배치하고, 컴포넌트에서 해당 영역을 비워 둔다.
  adChoicesPlacement: NativeAdChoicesPlacement.TOP_RIGHT,
  // 이미지 전용 노출을 전제로 하지만(비디오 제외는 AdMob 광고 단위 설정에서 관리한다.
  // Mobile Ads SDK 요청 옵션에는 비디오를 제외하는 플래그가 없다),
  // 동영상 크리에이티브가 들어와도 소리 없이 시작하도록 안전장치를 둔다.
  startVideoMuted: true,
  keywords: ['rest', 'wellness', 'self care', 'study', 'community'],
};

export function nativeAdRequestOptions(aspectRatio: NativeMediaAspectRatio): NativeAdRequestOptions {
  return { ...BASE_NATIVE_AD_REQUEST_OPTIONS, aspectRatio };
}

/** no-fill(광고 재고 없음)로 판단할 에러 코드 */
const NO_FILL_ERROR_CODES = new Set([
  'no-fill',
  'error-code-no-fill',
  'googleMobileAds/error-code-no-fill',
  'mediation-no-fill',
]);

/**
 * 네이티브 광고 1건 로드.
 * 성공 시 반환된 NativeAd 의 소유권은 호출자에게 있으며, 반드시 `destroy()` 로 해제해야 한다.
 */
export async function loadNativeAd(unitId: string): Promise<NativeAd> {
  await initializeAdMob();

  try {
    return await NativeAd.createForAdRequest(
      unitId,
      nativeAdRequestOptions(NativeMediaAspectRatio.LANDSCAPE),
    );
  } catch (error: unknown) {
    if (!isNoFillError(error)) throw error;

    // 가로형 재고가 없을 뿐일 수 있으므로 비율 제약 없이 재시도
    return NativeAd.createForAdRequest(unitId, nativeAdRequestOptions(NativeMediaAspectRatio.ANY));
  }
}

export function isNoFillError(error: unknown): boolean {
  const code = typeof error === 'object' && error !== null ? (error as { code?: unknown }).code : undefined;
  if (typeof code === 'string' && NO_FILL_ERROR_CODES.has(code)) return true;

  const message = (error instanceof Error ? error.message : typeof error === 'string' ? error : '').toLowerCase();
  return (
    message.includes('no-fill') ||
    message.includes('no fill') ||
    message.includes('no ad to show') ||
    message.includes('lack of ad inventory')
  );
}
