import { Host, Icon } from '@expo/ui';
import { BlurView } from 'expo-blur';
import { useTheme } from 'expo-router';
import type { RefObject } from 'react';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAppColors } from '@/theme';

export const STACK_HEADER_CONTENT_HEIGHT = 50;
const BACK_BUTTON_SIZE = 40;

const BACK_ICON = Icon.select({
  ios: 'chevron.left',
  android: import('@expo/material-symbols/chevron_left.xml'),
});

export type StackHeaderProps = {
  blurTarget: RefObject<View | null>;
  onBack: () => void;
};

/** `(stacks)` 화면에서 공통으로 사용하는 무제목 edge-to-edge 헤더. */
export function StackHeader({ blurTarget, onBack }: StackHeaderProps) {
  const insets = useSafeAreaInsets();
  const colors = useAppColors();
  const isDark = useTheme().dark;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.header, { height: insets.top + STACK_HEADER_CONTENT_HEIGHT }]}>
      <View pointerEvents="box-none" style={[styles.content, { marginTop: insets.top }]}>
        <Pressable
          accessibilityHint="이전 화면으로 이동합니다"
          accessibilityLabel="뒤로가기"
          accessibilityRole="button"
          hitSlop={4}
          onPress={onBack}
          style={({ pressed }) => [styles.backButton, pressed && styles.backButtonPressed]}>
          <BlurView
            blurMethod="dimezisBlurViewSdk31Plus"
            blurReductionFactor={2}
            blurTarget={blurTarget}
            intensity={70}
            tint="systemThinMaterial"
            style={[
              styles.glass,
              {
                backgroundColor: isDark
                  ? 'rgba(255, 255, 255, 0.08)'
                  : 'rgba(255, 255, 255, 0.42)',
                borderColor: colors.border,
              },
            ]}>
            <Host matchContents>
              <Icon name={BACK_ICON} size={24} color={colors.text} />
            </Host>
          </BlurView>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
  },
  content: {
    height: STACK_HEADER_CONTENT_HEIGHT,
    justifyContent: 'center',
    paddingHorizontal: 8,
  },
  backButton: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 44,
    ...Platform.select({
      ios: {
        shadowColor: '#000000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.12,
        shadowRadius: 4,
      },
      android: {
        elevation: 2,
      },
    }),
  },
  backButtonPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.94 }],
  },
  glass: {
    alignItems: 'center',
    borderRadius: BACK_BUTTON_SIZE / 2,
    borderWidth: StyleSheet.hairlineWidth,
    height: BACK_BUTTON_SIZE,
    justifyContent: 'center',
    overflow: 'hidden',
    width: BACK_BUTTON_SIZE,
  },
});
