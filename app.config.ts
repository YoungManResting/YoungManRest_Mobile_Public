import type { ConfigContext, ExpoConfig } from 'expo/config';

/**
 * 앱 variant 분리
 * - production  : 쉬었음        / com.rested.app     / scheme: rested
 * - development : 쉬었음(dev)   / com.rested.app.dev / scheme: rested-dev
 *
 * APP_VARIANT 주입 경로
 * - 로컬 개발: .env.development (npx expo start / run:ios / run:android → NODE_ENV=development)
 * - 프로덕션 : .env.production + eas.json 의 build.production.env (이중 안전장치)
 */
type AppVariant = 'development' | 'production';

const APP_VARIANT: AppVariant = process.env.APP_VARIANT === 'production' ? 'production' : 'development';
const EAS_PROJECT_ID = process.env.EAS_PROJECT_ID;
const IS_DEV = APP_VARIANT === 'development';
/** 쉬었음 브랜드 원색 — 스플래시 배경과 알림 아이콘 강조색에 공유한다 (src/theme 의 BRAND_GREEN 과 동일) */
const BRAND_GREEN = '#2DA54E';
const SPLASH_BACKGROUND = BRAND_GREEN;

const APP_NAME = IS_DEV ? '쉬었음(dev)' : '쉬었음';
const BUNDLE_ID = IS_DEV ? 'com.rested.app.dev' : 'com.rested.app';
const SCHEME = IS_DEV ? 'rested-dev' : 'rested';

/**
 * react-native-google-mobile-ads 16.3.4 가 고정한 GMA SDK 와 호환되는 Pangle 어댑터.
 * - Android: GMA 25.0.0 과 검증된 버전
 * - iOS: GMA 13.1.0 에서 사용 가능한 버전
 *
 * 최신 어댑터는 더 높은 GMA SDK 를 요구할 수 있으므로 RN 광고 패키지를 올릴 때 함께 갱신한다.
 * 출처: Google Mobile Ads Pangle mediation Android/iOS 호환성 표 (확인: 2026-08-17)
 */
const PANGLE_ANDROID_ADAPTER_VERSION = '7.9.1.1.0';
const PANGLE_IOS_ADAPTER_VERSION = '7.9.0.6.0';
const PANGLE_ANDROID_MAVEN_REPOSITORY = 'https://artifact.bytedance.com/repository/pangle/';

/**
 * iOS App Tracking Transparency 안내 문구.
 * react-native-google-mobile-ads 와 expo-tracking-transparency 두 플러그인이
 * 동일한 Info.plist 키(NSUserTrackingUsageDescription)를 쓰므로 같은 값을 공유한다.
 * (expo-tracking-transparency 는 값을 주지 않으면 영문 기본 문구를 넣는다)
 */
const USER_TRACKING_USAGE_DESCRIPTION =
  '맞춤 광고를 제공하기 위해 기기 식별자를 사용합니다. 허용하지 않아도 광고는 표시되며, 맞춤도가 낮아질 수 있습니다.';

/**
 * Google 및 선별된 서드파티 구매자 SKAdNetwork 식별자 (총 50개).
 * 출처: https://developers.google.com/admob/ios/3p-skadnetworks
 * 확인 시점: 2026-08-09 (문서상 목록 갱신일 2025-04-02)
 * ※ 목록은 변경될 수 있으므로 주기적으로 위 문서와 대조해 갱신할 것.
 */
const SK_AD_NETWORK_ITEMS = [
  'cstr6suwn9.skadnetwork', // Google
  '4fzdc2evr5.skadnetwork', // Aarki
  '2fnua5tdw4.skadnetwork', // Adform
  'ydx93a7ass.skadnetwork', // Adikteev
  'p78axxw29g.skadnetwork', // Amazon
  'v72qych5uu.skadnetwork', // Appier
  'ludvb6z3bs.skadnetwork', // Applovin
  'cp8zw746q7.skadnetwork', // Arpeely
  '3sh42y64q3.skadnetwork', // Basis
  'c6k4g5qg8m.skadnetwork', // Beeswax.io
  's39g8k73mm.skadnetwork', // Bidease
  'wg4vff78zm.skadnetwork', // BidMachine
  '3qy4746246.skadnetwork', // Bigabid Media
  'f38h382jlk.skadnetwork', // Chartboost
  'hs6bdukanm.skadnetwork', // Criteo
  'mlmmfzh3r3.skadnetwork', // Digital Turbine DSP
  'v4nxqhlyqp.skadnetwork', // i-mobile
  'wzmmz9fp6w.skadnetwork', // InMobi
  'su67r6k2v3.skadnetwork', // ironSource Ads
  'yclnxrl5pm.skadnetwork', // Jampp
  't38b2kh725.skadnetwork', // LifeStreet Media
  '7ug5zh24hu.skadnetwork', // Liftoff
  'gta9lk7p23.skadnetwork', // Liftoff Monetize
  'vutu7akeur.skadnetwork', // LINE Ads Network
  'y5ghdn5j9k.skadnetwork', // Mediaforce
  'v9wttpbfk9.skadnetwork', // Meta (1 of 2)
  'n38lu8286q.skadnetwork', // Meta (2 of 2)
  '47vhws6wlr.skadnetwork', // MicroAd
  'kbd757ywx3.skadnetwork', // Mintegral / Mobvista
  '9t245vhmpl.skadnetwork', // Moloco
  'a2p9lx4jpn.skadnetwork', // Opera
  '22mmun2rn5.skadnetwork', // Pangle
  '44jx6755aq.skadnetwork', // Persona.ly
  'k674qkevps.skadnetwork', // PubMatic
  '4468km3ulz.skadnetwork', // Realtime Technologies
  '2u9pt9hc89.skadnetwork', // Remerge
  '8s468mfl3y.skadnetwork', // RTB House
  'klf5c3l5u5.skadnetwork', // Sift Media
  'ppxm28t8ap.skadnetwork', // Smadex
  'kbmxgpxpgc.skadnetwork', // StackAdapt
  'uw77j35x4d.skadnetwork', // The Trade Desk
  '578prtvx9j.skadnetwork', // Unicorn
  '4dzt52r2t5.skadnetwork', // Unity Ads
  'tl55sbb4fm.skadnetwork', // Verve
  'c3frkrj4fj.skadnetwork', // Viant
  'e5fvkxwrpn.skadnetwork', // Yahoo!
  '8c4e2ghe7u.skadnetwork', // Yahoo! Japan Ads
  '3rd42ekr43.skadnetwork', // YouAppi
  '97r2b46745.skadnetwork', // Zemanta
  '3qcr597p9d.skadnetwork', // Zucks
];

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: APP_NAME,
  slug: 'rested',
  version: '9.2026.001',
  orientation: 'portrait',
  scheme: SCHEME,
  userInterfaceStyle: 'automatic',
  // 루트 뷰(React 트리 밖) 기본 배경. 라이트 기준 순백이며,
  // 다크 전환 시에는 src/app/_layout.tsx 에서 SystemUI 로 런타임 갱신한다.
  backgroundColor: '#FFFFFF',
  icon: './src/asset/icon.png',

  ios: {
    bundleIdentifier: BUNDLE_ID,
    supportsTablet: false,
    icon: './src/asset/icon.png',
    backgroundColor: '#FFFFFF',
    // 웹뷰의 Sign in with Apple JS가 이 App ID를 primary App ID로 사용한다.
    // Apple Developer Portal의 capability를 EAS가 비활성화하지 않도록 entitlement를 명시한다.
    entitlements: {
      'com.apple.developer.applesignin': ['Default'],
    },
    infoPlist: {
      GADNativeAdValidatorEnabled: false,
      ITSAppUsesNonExemptEncryption: false,
      // Expo Dev Client가 LAN의 Metro(`http://<local-ip>:8081`)에서 JS bundle을
      // 내려받을 수 있도록 development 빌드에서만 ATS를 완화한다.
      ...(IS_DEV
        ? {
            NSAppTransportSecurity: {
              NSAllowsArbitraryLoads: true,
            },
          }
        : {}),
    },
  },

  android: {
    package: BUNDLE_ID,
    adaptiveIcon: {
      foregroundImage: './src/asset/adaptive-icon.png',
      backgroundColor: '#FFFFFF',
    },
    // 네이티브 탭바가 키보드 위로 올라오게 하려면 "resize" 필요 (SDK 56+ tabBarRespectsIMEInsets)
    softwareKeyboardLayoutMode: 'resize',
    // Android 9+에서는 기본적으로 HTTP cleartext가 차단된다. Dev Client의
    // LAN Metro bundle 접속만 development variant에서 허용한다.
    ...(IS_DEV ? { usesCleartextTraffic: true } : {}),
  },

  web: {
    bundler: 'metro',
    output: 'static',
    favicon: './src/asset/favicon.png',
  },

  plugins: [
    'expo-router',
    'expo-status-bar',
    'expo-web-browser',
    'expo-secure-store',
    // Android 의 userInterfaceStyle / iOS 의 backgroundColor 적용에 필요
    'expo-system-ui',
    // 로컬 알림(매일 아침 알림). 원격 푸시를 쓰지 않으므로 FCM/APNs 설정은 필요하지 않다.
    // color 는 Android 알림 트레이의 아이콘 강조색이며, 아이콘은 지정하지 않으면 앱 아이콘을 쓴다.
    ['expo-notifications', { color: BRAND_GREEN }],
    [
      'expo-splash-screen',
      {
        image: './src/asset/splash-mark.png',
        imageWidth: 148,
        resizeMode: 'contain',
        backgroundColor: SPLASH_BACKGROUND,
        dark: {
          image: './src/asset/splash-mark.png',
          imageWidth: 148,
          resizeMode: 'contain',
          backgroundColor: SPLASH_BACKGROUND,
        },
      },
    ],
    // Google AdMob (네이티브 광고). 앱 ID는 빌드 환경 변수로 주입합니다.
    [
      'react-native-google-mobile-ads',
      {
        androidAppId: process.env.ADMOB_ANDROID_APP_ID,
        iosAppId: process.env.ADMOB_IOS_APP_ID,
        userTrackingUsageDescription: USER_TRACKING_USAGE_DESCRIPTION,
        skAdNetworkItems: SK_AD_NETWORK_ITEMS,
      },
    ],
    // AdMob Pangle 입찰/워터폴 미디에이션 SDK + 어댑터.
    // expo prebuild/EAS Local Build 때 Android Gradle 및 iOS Podfile 에 주입된다.
    [
      'expo-build-properties',
      {
        android: {
          extraMavenRepos: [PANGLE_ANDROID_MAVEN_REPOSITORY],
        },
        ios: {
          useFrameworks: 'static',
          // 반복하는 EAS Local iOS 빌드에서 C/C++ 컴파일 결과를 로컬 ccache로 재사용한다.
          ccacheEnabled: true,
          extraPods: [
            {
              name: 'GoogleMobileAdsMediationPangle',
              version: PANGLE_IOS_ADAPTER_VERSION,
            },
          ],
        },
      },
    ],
    ['./plugins/with-pangle-android-adapter', { adapterVersion: PANGLE_ANDROID_ADAPTER_VERSION }],
    // iOS ATT 권한 요청 API + Android AD_ID 권한 선언
    [
      'expo-tracking-transparency',
      {
        userTrackingPermission: USER_TRACKING_USAGE_DESCRIPTION,
      },
    ],
  ],

  experiments: {
    typedRoutes: true,
  },

  extra: {
    appVariant: APP_VARIANT,
    ...(EAS_PROJECT_ID ? { eas: { projectId: EAS_PROJECT_ID } } : {}),
  },
});
