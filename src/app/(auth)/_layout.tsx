import { Stack } from 'expo-router';

import { BRAND_GREEN } from '@/theme';

/** 인증 화면 전용 네비게이션 셸. */
export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        animation: 'fade',
        contentStyle: { backgroundColor: BRAND_GREEN },
        headerShown: false,
      }}
    />
  );
}
