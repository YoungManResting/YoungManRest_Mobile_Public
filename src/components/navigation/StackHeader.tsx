import { Host, Icon } from '@expo/ui';
import { BlurView } from 'expo-blur';
import { useTheme } from 'expo-router';
import type { RefObject } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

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
  safeAreaTop: number;
  title?: string;
};

/** `(stacks)` 화면에서 공통으로 사용하는 edge-to-edge 헤더. */
export function StackHeader({ blurTarget, onBack, safeAreaTop, title }: StackHeaderProps) {
  const colors = useAppColors();
  const isDark = useTheme().dark;

  return (
    <View
      pointerEvents="box-none"
      style={[styles.header, { height: safeAreaTop + STACK_HEADER_CONTENT_HEIGHT }]}>
      <View pointerEvents="box-none" style={[styles.content, { marginTop: safeAreaTop }]}>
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
        {title ? (
          <Text
            accessibilityRole="header"
            maxFontSizeMultiplier={1.4}
            numberOfLines={1}
            pointerEvents="none"
            style={[styles.title, { color: colors.text }]}>
            {title}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    width: '100%',
  },
  content: {
    alignItems: 'center',
    flexDirection: 'row',
    height: STACK_HEADER_CONTENT_HEIGHT,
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
  title: {
    fontSize: 17,
    fontWeight: '600',
    left: 60,
    position: 'absolute',
    right: 60,
    textAlign: 'center',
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
