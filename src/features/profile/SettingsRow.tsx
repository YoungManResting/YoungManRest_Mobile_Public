import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppColors } from '@/theme';

import { Chevron } from './Chevron';

/**
 * 설정 목록의 한 행. SwiftUI `LabeledContent` / `NavigationLink` 의 레이아웃을 따른다.
 *
 * - 좌측: 레이블 / 우측: 보조 값(value) → 이동 표시(chevron)
 * - `onPress` 가 없으면 누를 수 없는 정보 행으로 취급한다(앱 버전 등).
 * - 행 사이 구분선은 두지 않는다. 섹션 카드의 면 색과 여백으로만 그룹을 표현한다.
 */

export type SettingsRowProps = {
  /** 행 제목 */
  label: string;
  /** 우측에 표시할 보조 값 (예: 앱 버전, 캐시 용량) */
  value?: string;
  /** 우측 이동 표시 여부 — 기본값은 `onPress` 가 있을 때 true */
  showChevron?: boolean;
  /** 파괴적 동작(삭제 등)이면 경고색으로 표시 */
  destructive?: boolean;
  onPress?: () => void;
};

const MIN_HEIGHT = 48;

export function SettingsRow({
  label,
  value,
  showChevron,
  destructive = false,
  onPress,
}: SettingsRowProps) {
  const colors = useAppColors();
  const interactive = Boolean(onPress);
  const withChevron = showChevron ?? interactive;
  const labelColor = destructive ? colors.notification : colors.text;

  const content = (pressed: boolean) => (
    <View style={[styles.row, pressed && { backgroundColor: colors.border }]}>
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.6}
        style={[styles.label, { color: labelColor }]}>
        {label}
      </Text>

      <View style={styles.accessory}>
        {value ? (
          <Text
            numberOfLines={1}
            maxFontSizeMultiplier={1.6}
            style={[styles.value, { color: colors.textMuted }]}>
            {value}
          </Text>
        ) : null}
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
    flex: 1,
    fontSize: 17,
    fontWeight: '500',
    ...Platform.select({
      ios: { letterSpacing: -0.2 },
      default: {},
    }),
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
