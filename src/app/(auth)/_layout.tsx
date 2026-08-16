import { Stack } from 'expo-router';

import { useAppColors } from '@/theme';

/** 인증 화면 전용 네비게이션 셸. */
export default function AuthLayout() {
  const colors = useAppColors();

  return (
    <Stack
      screenOptions={{
        animation: 'fade',
        contentStyle: { backgroundColor: colors.background },
        headerShown: false,
      }}
    />
  );
}
