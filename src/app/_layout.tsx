import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export const unstable_settings = {
  initialRouteName: '(tabs)',
};

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }}>
        {/* 탭 셸: 앱의 기본 화면 */}
        <Stack.Screen name="(tabs)" />
        {/* 탭 위로 push 되는 상세/하위 화면들 */}
        <Stack.Screen name="(stacks)" />
      </Stack>
    </GestureHandlerRootView>
  );
}
