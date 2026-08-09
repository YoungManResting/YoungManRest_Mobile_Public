import { Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { initializeAdMob } from '@/ads/admob';
import { AuthLandingLayout } from '@/components/auth/AuthLandingLayout';
import { appColors, navigationTheme } from '@/theme';

export const unstable_settings = {
  // 인증 기능이 연결되기 전까지 로그인 화면을 앱의 시작점으로 사용한다.
  initialRouteName: '(auth)',
};

// 첫 React 프레임이 준비될 때까지 네이티브 스플래시를 유지한다.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const isDark = useColorScheme() === 'dark';
  const colors = appColors(isDark);
  const [isSplashVisible, setIsSplashVisible] = useState(true);
  const splashOpacity = useRef(new Animated.Value(1)).current;
  const didStartSplashExit = useRef(false);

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

  const handleRootLayout = useCallback(() => {
    if (didStartSplashExit.current) {
      return;
    }

    didStartSplashExit.current = true;
    SplashScreen.hide();

    Animated.timing(splashOpacity, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setIsSplashVisible(false);
    });
  }, [splashOpacity]);

  return (
    <GestureHandlerRootView
      onLayout={handleRootLayout}
      style={{ flex: 1, backgroundColor: colors.background }}>
      {/* 이 아래 모든 레이아웃(스택 헤더, 화면 배경)이 이 테마를 따른다 */}
      <ThemeProvider value={navigationTheme(isDark)}>
        <StatusBar hidden={isSplashVisible} style="auto" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: colors.background },
          }}>
          {/* 로그인 및 회원가입 화면 */}
          <Stack.Screen name="(auth)" />
          {/* 탭 셸: 앱의 기본 화면 */}
          <Stack.Screen name="(tabs)" />
          {/* 탭 위로 push 되는 상세/하위 화면들 */}
          <Stack.Screen name="(stacks)" />
        </Stack>
      </ThemeProvider>

      {isSplashVisible ? (
        <Animated.View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          pointerEvents="none"
          style={[styles.splash, { opacity: splashOpacity }]}>
          <AuthLandingLayout />
        </Animated.View>
      ) : null}
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  splash: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
  },
});
