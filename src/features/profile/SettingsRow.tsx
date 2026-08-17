import type { ReactNode } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppColors } from '@/theme';

import { Chevron } from './Chevron';

/**
 * 설정 목록의 한 행. SwiftUI `LabeledContent` / `NavigationLink` 의 레이아웃을 따른다.
 *
 * - 좌측: 레이블 / 우측: 보조 값(value) → 컨트롤(accessory) → 이동 표시(chevron)
 * - `onPress` 가 없으면 누를 수 없는 정보 행으로 취급한다(앱 버전 등).
 * - `accessory` 로 토글 같은 컨트롤을 우측에 두는 행은 행 전체를 누르게 하지 않는다.
 *   컨트롤과 행이 각각 터치를 받으면 어느 쪽이 반응했는지 알 수 없기 때문이다.
 * - 행 사이 구분선은 두지 않는다. 섹션 카드의 면 색과 여백으로만 그룹을 표현한다.
 */

export type SettingsRowProps = {
  /** 행 제목 */
  label: string;
  /** 우측에 표시할 보조 값 (예: 앱 버전, 캐시 용량) */
  value?: string;
  /** 레이블 아래 보조 설명 */
  description?: string;
  /** 우측에 놓을 컨트롤 (예: `Switch`) — `onPress` 와 함께 쓰지 않는다 */
  accessory?: ReactNode;
  /** 우측 이동 표시 여부 — 기본값은 `onPress` 가 있고 `accessory` 가 없을 때 true */
  showChevron?: boolean;
  /** 파괴적 동작(삭제 등)이면 경고색으로 표시 */
  destructive?: boolean;
  onPress?: () => void;
};

const MIN_HEIGHT = 48;

export function SettingsRow({
  label,
  value,
  description,
  accessory,
  showChevron,
  destructive = false,
  onPress,
}: SettingsRowProps) {
  const colors = useAppColors();
  const interactive = Boolean(onPress);
  const withChevron = showChevron ?? (interactive && !accessory);
  const labelColor = destructive ? colors.notification : colors.text;

  const content = (pressed: boolean) => (
    <View style={[styles.row, pressed && { backgroundColor: colors.border }]}>
      <View style={styles.labelBlock}>
        <Text
          numberOfLines={1}
          maxFontSizeMultiplier={1.6}
          style={[styles.label, { color: labelColor }]}>
          {label}
        </Text>
        {description ? (
          <Text maxFontSizeMultiplier={1.6} style={[styles.description, { color: colors.textMuted }]}>
            {description}
          </Text>
        ) : null}
      </View>

      <View style={styles.accessory}>
        {value ? (
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.6}
            style={[styles.value, { color: colors.textMuted }]}>
            {value}
          </Text>
        ) : null}
        {accessory}
        {withChevron ? <Chevron color={colors.textMuted} /> : null}
      </View>
    </View>
  );

  if (!interactive) {
    return content(false);
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={value ? `${label}, ${value}` : label}
      onPress={onPress}
      style={styles.pressable}>
      {({ pressed }) => content(pressed)}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: {
    // 눌림 배경을 직접 그리므로(카드 라운드 안에서 잘리도록) 별도 배경은 두지 않는다
    overflow: 'hidden',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    minHeight: MIN_HEIGHT,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  label: {
    fontSize: 17,
    fontWeight: '500',
    ...Platform.select({
      ios: { letterSpacing: -0.2 },
      default: {},
    }),
  },
  labelBlock: {
    flex: 1,
    gap: 2,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
  },
  accessory: {
    alignItems: 'center',
    flexDirection: 'row',
    flexShrink: 0,
    gap: 8,
  },
  value: {
    fontSize: 15,
    fontWeight: '400',
  },
});
