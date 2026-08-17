import {
  PermissionStatus,
  getTrackingPermissionsAsync,
  requestTrackingPermissionsAsync,
} from 'expo-tracking-transparency';
import { Platform } from 'react-native';
import mobileAds, { TestIds, type AdapterStatus } from 'react-native-google-mobile-ads';

/**
 * Google AdMob 초기화 담당 모듈.
 *
 * - 광고 단위 ID 는 .env.* 의 EXPO_PUBLIC_ADMOB_* 값에서 읽는다 (앱 ID 는 app.config.ts 플러그인에서 주입).
 * - iOS 는 ATT(App Tracking Transparency) 권한 요청을 먼저 마친 뒤 SDK 를 초기화한다.
 *   initialize() 시점에 광고 프리로드가 시작될 수 있으므로 순서가 중요하다.
 * - 한국 단독 타깃이므로 UMP/GDPR(AdsConsent) 동의 플로우는 구성하지 않는다.
 */

/** 플랫폼별 네이티브 광고 단위 ID (프로덕션 값) */
const NATIVE_AD_UNIT_ID_BY_PLATFORM = Platform.select({
  ios: process.env.EXPO_PUBLIC_ADMOB_IOS_NATIVE_UNIT_ID,
  android: process.env.EXPO_PUBLIC_ADMOB_ANDROID_NATIVE_UNIT_ID,
  default: undefined,
});

/**
 * 네이티브 광고 단위 ID.
 * 개발 빌드에서는 계정 정지 위험을 피하기 위해 항상 Google 테스트 단위를 사용한다.
 */
export const NATIVE_AD_UNIT_ID: string = __DEV__
  ? TestIds.NATIVE
  : (NATIVE_AD_UNIT_ID_BY_PLATFORM ?? '');

if (!__DEV__ && !NATIVE_AD_UNIT_ID_BY_PLATFORM) {
  console.warn(
    '[admob] 네이티브 광고 단위 ID 가 비어 있습니다. .env.production 의 EXPO_PUBLIC_ADMOB_*_NATIVE_UNIT_ID 를 확인하세요.',
  );
}

/** iOS ATT 권한이 아직 결정되지 않았다면 시스템 다이얼로그를 띄운다. */
async function requestTrackingPermissionIfNeeded(): Promise<void> {
  if (Platform.OS !== 'ios') return;

  const { status } = await getTrackingPermissionsAsync();
  if (status === PermissionStatus.UNDETERMINED) {
    await requestTrackingPermissionsAsync();
  }
}

let initialization: Promise<AdapterStatus[]> | null = null;

/**
 * Mobile Ads SDK 초기화. 앱 실행당 1회만 수행되며, 중복 호출 시 동일한 Promise 를 반환한다.
 * 광고를 로드하기 전에 이 Promise 가 settle 되기를 기다려야 한다.
 */
export function initializeAdMob(): Promise<AdapterStatus[]> {
  if (initialization) return initialization;

  const request = (async () => {
    await requestTrackingPermissionIfNeeded();

    if (__DEV__) {
      // 시뮬레이터/에뮬레이터를 테스트 기기로 등록 (실기기 개발 빌드는 TestIds 사용으로 커버)
      await mobileAds().setRequestConfiguration({ testDeviceIdentifiers: ['EMULATOR'] });
    }

    return mobileAds().initialize();
  })();

  // 일시적인 초기화 실패를 앱 실행 내내 캐시하지 않고 다음 광고 요청에서 복구할 수 있게 한다.
  initialization = request.catch((error: unknown) => {
    initialization = null;
    throw error;
  });

  return initialization;
}
