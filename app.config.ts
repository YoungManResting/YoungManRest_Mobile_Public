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
const IS_DEV = APP_VARIANT === 'development';

const BRAND_COLOR = '#2DA54E';
const BRAND_INK = '#181718';

const APP_NAME = IS_DEV ? '쉬었음(dev)' : '쉬었음';
const BUNDLE_ID = IS_DEV ? 'com.rested.app.dev' : 'com.rested.app';
const SCHEME = IS_DEV ? 'rested-dev' : 'rested';

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: APP_NAME,
  slug: 'rested',
  version: '1.0.0',
  orientation: 'portrait',
  scheme: SCHEME,
  userInterfaceStyle: 'automatic',
  // 루트 뷰(React 트리 밖) 기본 배경. 라이트 기준 순백이며,
  // 다크 전환 시에는 src/app/_layout.tsx 에서 SystemUI 로 런타임 갱신한다.
  backgroundColor: '#FFFFFF',
  icon: './src/asset/icon.png',
  primaryColor: BRAND_COLOR,

  ios: {
    bundleIdentifier: BUNDLE_ID,
    supportsTablet: false,
    icon: './src/asset/icon.png',
    backgroundColor: '#FFFFFF',
    infoPlist: {
      ITSAppUsesNonExemptEncryption: false,
    },
  },

  android: {
    package: BUNDLE_ID,
    adaptiveIcon: {
      foregroundImage: './src/asset/adaptive-icon.png',
      backgroundColor: BRAND_COLOR,
    },
    // 네이티브 탭바가 키보드 위로 올라오게 하려면 "resize" 필요 (SDK 56+ tabBarRespectsIMEInsets)
    softwareKeyboardLayoutMode: 'resize',
  },

  web: {
    bundler: 'metro',
    output: 'static',
    favicon: './src/asset/favicon.png',
  },

  plugins: [
    'expo-router',
    'expo-status-bar',
    // Android 의 userInterfaceStyle / iOS 의 backgroundColor 적용에 필요
    'expo-system-ui',
    [
      'expo-splash-screen',
      {
        image: './src/asset/splash-icon.png',
        imageWidth: 180,
        resizeMode: 'contain',
        backgroundColor: '#FFFFFF',
        dark: {
          image: './src/asset/splash-icon.png',
          imageWidth: 180,
          resizeMode: 'contain',
          backgroundColor: BRAND_INK,
        },
      },
    ],
  ],

  experiments: {
    typedRoutes: true,
  },

  extra: {
    appVariant: APP_VARIANT,
    ...(process.env.EAS_PROJECT_ID ? { eas: { projectId: process.env.EAS_PROJECT_ID } } : {}),
  },
});
