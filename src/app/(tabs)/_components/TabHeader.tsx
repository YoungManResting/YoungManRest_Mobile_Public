import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppColors } from '@/theme';

/**
 * 탭 메인 화면 공통 헤더.
 *
 * NativeTabs(expo-router/unstable-native-tabs)에는 헤더 API 가 없으므로
 * 각 탭 화면 최상단에 직접 렌더링해서 사용한다.
 *
 * - 좌측 정렬 타이틀과 선택적 우측 액션 슬롯
 * - 상태바 영역은 safe-area top inset 으로 확보 (루트 Stack 은 headerShown: false)
 * - 배경은 화면 배경과 같은 `colors.background` 를 써서 다크모드에서 톤이 갈리지 않게 하고,
 *   하단 구분선은 두지 않는다.
 */

const CONTENT_HEIGHT = 50;

export type TabHeaderProps = {
  /** 좌측에 표시할 탭 타이틀 (예: 홈, 할 일) */
  title: string;
  /** 헤더 우측에 표시할 액션 */
  right?: ReactNode;
};

export function TabHeader({ title, right }: TabHeaderProps) {
  const insets = useSafeAreaInsets();
  const colors = useAppColors();

  return (
    <View
      style={{
        paddingTop: insets.top,
        backgroundColor: colors.background,
      }}>
      <View style={styles.content}>
        <Text
          accessibilityRole="header"
          numberOfLines={1}
          maxFontSizeMultiplier={1.4}
          style={[styles.title, { color: colors.text }]}>
          {title}
        </Text>
        {right ? <View style={styles.right}>{right}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    height: CONTENT_HEIGHT,
    paddingHorizontal: 20,
  },
  title: {
    flex: 1,
    fontSize: 24,
    fontWeight: '700',
    ...Platform.select({
      ios: { letterSpacing: -0.4 },
      default: {},
    }),
  },
  right: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
