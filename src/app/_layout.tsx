import { Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { initializeAdMob } from '@/ads/admob';
import { AuthLandingLayout } from '@/components/auth/AuthLandingLayout';
import { appColors, navigationTheme } from '@/theme';
import { SessionProvider, useSession } from '@/auth/session';

// 첫 React 프레임이 준비될 때까지 네이티브 스플래시를 유지한다.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SessionProvider>
      <AuthenticatedRootLayout />
    </SessionProvider>
  );
}

function AuthenticatedRootLayout() {
  const isDark = useColorScheme() === 'dark';
  const colors = appColors(isDark);
  const { user, loading } = useSession();
  const [isSplashVisible, setIsSplashVisible] = useState(true);
  const [rootReady, setRootReady] = useState(false);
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

  useEffect(() => {
    if (!rootReady || loading || didStartSplashExit.current) return;
    didStartSplashExit.current = true;
    SplashScreen.hide();

    Animated.timing(splashOpacity, {
      toValue: 0,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      setIsSplashVisible(false);
    });
  }, [loading, rootReady, splashOpacity]);

  const handleRootLayout = useCallback(() => {
    setRootReady(true);
  }, []);

  return (
    <GestureHandlerRootView
      onLayout={handleRootLayout}
      style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardProvider preserveEdgeToEdge>
        {/* 이 아래 모든 레이아웃(스택 헤더, 화면 배경)이 이 테마를 따른다 */}
        <ThemeProvider value={navigationTheme(isDark)}>
          <StatusBar hidden={isSplashVisible} style="auto" />
          {/*
            Expo Router 권장 인증 흐름: 세션 복원이 끝난 뒤에만 네비게이터를 만든다.
            따라서 로그인 사용자가 (auth)를 잠시 마운트했다가 (tabs)로 전환하는 일이 없고,
            비로그인 사용자는 인증 화면을, 로그인 사용자는 홈 탭을 첫 화면으로 바로 받는다.
          */}
          {!loading ? (
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
              }}>
              <Stack.Protected guard={!user}>
                <Stack.Screen name="(auth)" />
              </Stack.Protected>
              <Stack.Protected guard={Boolean(user)}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="(stacks)" />
              </Stack.Protected>
            </Stack>
          ) : null}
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
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  splash: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
  },
});
