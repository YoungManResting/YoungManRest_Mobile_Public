import { DarkTheme, DefaultTheme, useTheme, type Theme } from 'expo-router';

/**
 * 앱 전역 색상 테마.
 *
 * 시스템 색상 스킴(라이트/다크)에 대응한다. 네이티브 쪽 설정은 다음과 같이 맞춰져 있다.
 * - app.config.ts: `userInterfaceStyle: 'automatic'`, `backgroundColor`
 * - iOS Info.plist: `UIUserInterfaceStyle = Automatic`
 * - Android: `Theme.AppCompat.DayNight.NoActionBar` + MainActivity 의 `uiMode` configChanges
 *
 * 색상 소비 방법
 * - 화면/컴포넌트: `useAppColors()`
 * - 네비게이터(스택 헤더, 화면 배경): 루트 레이아웃에서 `ThemeProvider` 에 주입되는
 *   `lightNavigationTheme` / `darkNavigationTheme`
 */

/** 브랜드 원색. app.config.ts 의 BRAND_COLOR / BRAND_INK 과 동일한 값. */
export const BRAND = {
  green: '#2DA54E',
  greenOnDark: '#5FD37F',
  ink: '#181718',
} as const;

/** iOS 시스템 기본 회색(라이트) — systemGray6 / systemGroupedBackground 와 동일한 값. */
export const APPLE_SYSTEM_GRAY_6 = '#F2F2F7';

/** 메인 콘텐츠 카드의 공통 외곽 모서리. 네이티브 광고와 섹션 카드를 같은 리듬으로 맞춘다. */
export const CARD_BORDER_RADIUS = 8;

export type AppColors = {
  /** 화면 기본 배경 — 라이트는 시스템 회색이 아닌 순백(#FFFFFF) */
  background: string;
  /** 헤더·카드 등 배경 위에 올라가는 면 */
  surface: string;
  /**
   * 배경과 대비되는 그룹 면 — 설정 목록처럼 여러 행을 하나로 감싸는 카드에 쓴다.
   * 라이트 배경이 순백이라 `surface` 로는 구분이 되지 않으므로 한 단계 눌린 색을 쓴다.
   */
  surfaceMuted: string;
  /** 기본 텍스트 */
  text: string;
  /** 보조 텍스트 */
  textMuted: string;
  /** 구분선 */
  border: string;
  /** 브랜드 강조색 (탭 tint, 링크 등) */
  tint: string;
  /** 배지·알림 */
  notification: string;
};

export const lightColors: AppColors = {
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceMuted: APPLE_SYSTEM_GRAY_6,
  text: BRAND.ink,
  textMuted: 'rgba(24, 23, 24, 0.55)',
  border: 'rgba(24, 23, 24, 0.08)',
  tint: BRAND.green,
  notification: '#FF3B30',
};

export const darkColors: AppColors = {
  background: BRAND.ink,
  surface: '#201F20',
  surfaceMuted: '#262526',
  text: '#F7F7F7',
  textMuted: 'rgba(247, 247, 247, 0.6)',
  border: 'rgba(247, 247, 247, 0.12)',
  tint: BRAND.greenOnDark,
  notification: '#FF453A',
};

export function appColors(isDark: boolean): AppColors {
  return isDark ? darkColors : lightColors;
}

export type NativeAdColors = {
  /** 광고 카드 면 */
  surface: string;
  /** 미디어(이미지·동영상) 로딩 전 플레이스홀더 */
  media: string;
  /** 헤드라인 등 기본 텍스트 */
  text: string;
  /** 광고 배지·본문 등 보조 텍스트 */
  textMuted: string;
  /** 카드 내부 구분선 */
  border: string;
  /** CTA 버튼 배경 */
  ctaBackground: string;
  /** CTA 버튼 텍스트 */
  ctaText: string;
};

/**
 * 네이티브 광고 카드 전용 색상.
 *
 * 광고 크리에이티브(대부분 밝은 배경 기준으로 제작됨)의 가독성을 유지하기 위해
 * 앱 테마와 반대로 두 모드 모두 "밝은 면"을 사용한다.
 * - 다크 모드 : 흰색(#FFFFFF) — 어두운 화면에서 광고 영역이 카드처럼 분리되어 보인다
 * - 라이트 모드: 애플 시스템 기본 회색(systemGray6) — 흰 배경 화면과 자연스럽게 구분된다
 *
 * 두 배경 모두 밝으므로 텍스트는 잉크 계열로 고정한다(테마에 따라 반전시키지 않는다).
 */
export function nativeAdColors(isDark: boolean): NativeAdColors {
  return {
    surface: isDark ? '#FFFFFF' : APPLE_SYSTEM_GRAY_6,
    media: isDark ? APPLE_SYSTEM_GRAY_6 : '#E5E5EA',
    text: '#4D4D4D',
    textMuted: 'rgba(24, 23, 24, 0.55)',
    border: 'rgba(24, 23, 24, 0.10)',
    ctaBackground: BRAND.green,
    ctaText: '#FFFFFF',
  };
}

/** 현재 테마 기준 네이티브 광고 카드 색상. */
export function useNativeAdColors(): NativeAdColors {
  return nativeAdColors(useTheme().dark);
}

/**
 * 현재 테마의 색상 토큰.
 * expo-router 가 항상 `ThemeProvider` 를 제공하므로 어느 화면에서든 사용할 수 있고,
 * 특정 레이아웃에서 테마를 덮어써도 그 값을 따른다.
 */
export function useAppColors(): AppColors {
  return appColors(useTheme().dark);
}

/** expo-router(React Navigation) 테마로 변환 — 스택 헤더/화면 배경에 그대로 적용된다. */
function toNavigationTheme(base: Theme, colors: AppColors): Theme {
  return {
    ...base,
    colors: {
      ...base.colors,
      primary: colors.tint,
      background: colors.background,
      card: colors.surface,
      text: colors.text,
      border: colors.border,
      notification: colors.notification,
    },
  };
}

export const lightNavigationTheme = toNavigationTheme(DefaultTheme, lightColors);
export const darkNavigationTheme = toNavigationTheme(DarkTheme, darkColors);

export function navigationTheme(isDark: boolean): Theme {
  return isDark ? darkNavigationTheme : lightNavigationTheme;
}
