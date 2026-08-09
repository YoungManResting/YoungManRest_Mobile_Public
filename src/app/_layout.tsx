import { Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { initializeAdMob } from '@/ads/admob';
import { appColors, navigationTheme } from '@/theme';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

export default function RootLayout() {
  const isDark = useColorScheme() === 'dark';
  const colors = appColors(isDark);

  // AdMob 초기화(iOS 는 ATT 권한 요청 후). 앱 실행당 1회.
  useEffect(() => {
    initializeAdMob().catch((error: unknown) => {
      console.warn('[admob] 초기화 실패', error);
    });
  }, []);

  // React 트리 밖의 루트 뷰 배경. 화면 전환·테마 전환 시 흰색/검은색이 스치는 것을 막는다.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background);
  }, [colors.background]);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* 이 아래 모든 레이아웃(스택 헤더, 화면 배경)이 이 테마를 따른다 */}
      <ThemeProvider value={navigationTheme(isDark)}>
        <StatusBar style="auto" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}>
          {/* 탭 셸: 앱의 기본 화면 */}
          <Stack.Screen name="(tabs)" />
          {/* 탭 위로 push 되는 상세/하위 화면들 */}
          <Stack.Screen name="(stacks)" />
        </Stack>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}
