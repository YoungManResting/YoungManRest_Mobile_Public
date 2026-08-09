import { Platform, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/**
 * 탭 메인 화면 공통 헤더.
 *
 * NativeTabs(expo-router/unstable-native-tabs)에는 헤더 API 가 없으므로
 * 각 탭 화면 최상단에 직접 렌더링해서 사용한다.
 *
 * - 좌측 정렬 타이틀 1개 (우측 액션 슬롯은 의도적으로 없음)
 * - 상태바 영역은 safe-area top inset 으로 확보 (루트 Stack 은 headerShown: false)
 * - `userInterfaceStyle: 'automatic'` 이므로 라이트/다크 색상을 함께 정의
 */

const CONTENT_HEIGHT = 56;

const PALETTE = {
  light: {
    background: '#FFFFFF',
    title: '#181718',
    border: 'rgba(24, 23, 24, 0.08)',
  },
  dark: {
    background: '#181718',
    title: '#F7F7F7',
    border: 'rgba(247, 247, 247, 0.12)',
  },
} as const;

export type TabHeaderProps = {
  /** 좌측에 표시할 탭 타이틀 (예: 홈, 할 일) */
  title: string;
};

export function TabHeader({ title }: TabHeaderProps) {
  const insets = useSafeAreaInsets();
  const colors = useColorScheme() === 'dark' ? PALETTE.dark : PALETTE.light;

  return (
    <View
      style={[
        styles.container,
        {
          paddingTop: insets.top,
          backgroundColor: colors.background,
          borderBottomColor: colors.border,
        },
      ]}>
      <View style={styles.content}>
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          maxFontSizeMultiplier={1.4}
          style={[styles.title, { color: colors.title }]}>
          {title}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  content: {
    height: CONTENT_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    ...Platform.select({
      ios: { letterSpacing: -0.4 },
      default: {},
    }),
  },
});
