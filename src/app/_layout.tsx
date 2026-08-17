import { Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { useEffect } from 'react';
import { useColorScheme } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { KeyboardProvider } from 'react-native-keyboard-controller';

import { initializeAdMob, NATIVE_AD_UNIT_ID } from '@/ads/admob';
import { clearPreloadedNativeAds, preloadNativeAd } from '@/ads/native-ad-cache';
import { appColors, navigationTheme } from '@/theme';
import { SessionProvider, useSession } from '@/auth/session';
import { NotificationProvider } from '@/features/notifications/NotificationStore';
import { TodoProvider } from '@/features/todo/TodoStore';

// 첫 React 프레임이 준비될 때까지 네이티브 스플래시를 유지한다.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  return (
    <SessionProvider>
      <NotificationProvider>
        <TodoProvider>
          <AuthenticatedRootLayout />
        </TodoProvider>
      </NotificationProvider>
    </SessionProvider>
  );
}

function AuthenticatedRootLayout() {
  const isDark = useColorScheme() === 'dark';
  const colors = appColors(isDark);
  const { user, loading } = useSession();

  // AdMob 초기화(iOS 는 ATT 권한 요청 후). 앱 실행당 1회.
  useEffect(() => {
    void initializeAdMob()
      .then(() => preloadNativeAd(NATIVE_AD_UNIT_ID))
      .catch((error: unknown) => {
        console.warn('[admob] 초기화 실패', error);
      });

    return clearPreloadedNativeAds;
  }, []);

  // React 트리 밖의 루트 뷰 배경. 화면 전환·테마 전환 시 흰색/검은색이 스치는 것을 막는다.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background);
  }, [colors.background]);

  useEffect(() => {
    if (loading) return;
    SplashScreen.hide();
  }, [loading]);

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.background }}>
      <KeyboardProvider preserveEdgeToEdge>
        {/* 이 아래 모든 레이아웃(스택 헤더, 화면 배경)이 이 테마를 따른다 */}
        <ThemeProvider value={navigationTheme(isDark)}>
          <StatusBar style="auto" />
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
      </KeyboardProvider>
    </GestureHandlerRootView>
  );
}
