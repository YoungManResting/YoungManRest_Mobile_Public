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

export type AppColors = {
  /** 화면 기본 배경 — 라이트는 시스템 회색이 아닌 순백(#FFFFFF) */
  background: string;
  /** 헤더·카드 등 배경 위에 올라가는 면 */
  surface: string;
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
  text: BRAND.ink,
  textMuted: 'rgba(24, 23, 24, 0.55)',
  border: 'rgba(24, 23, 24, 0.08)',
  tint: BRAND.green,
  notification: '#FF3B30',
};

export const darkColors: AppColors = {
  background: BRAND.ink,
  surface: '#201F20',
  text: '#F7F7F7',
  textMuted: 'rgba(247, 247, 247, 0.6)',
  border: 'rgba(247, 247, 247, 0.12)',
  tint: BRAND.greenOnDark,
  notification: '#FF453A',
};

export function appColors(isDark: boolean): AppColors {
  return isDark ? darkColors : lightColors;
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
