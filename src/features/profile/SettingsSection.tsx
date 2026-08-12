import type { ReactNode } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';

import { CARD_BORDER_RADIUS, useAppColors } from '@/theme';

/**
 * 설정 목록의 한 섹션. SwiftUI `Section`(insetGrouped List) 의 형태를 RN 프리미티브로 재현한다.
 *
 * - 제목·행·푸터가 모두 하나의 라운드 카드 안에 들어간다(제목이 카드 밖으로 나가지 않는다).
 * - 제목은 행 레이블(17)보다 큰 20pt 로 두어 섹션 위계를 만든다.
 * - 구분선·테두리는 두지 않고 면 색과 여백으로만 그룹을 표현한다.
 *
 * 카드 면은 `surfaceMuted` — 라이트에서는 순백 배경 위의 시스템 회색, 다크에서는 배경보다
 * 한 단계 밝은 면이므로 시스템 테마를 따라 자동으로 대비가 유지된다.
 */

export type SettingsSectionProps = {
  /** 카드 상단에 표시할 섹션 제목 (예: 계정) */
  title: string;
  /** 마지막 행 아래 보조 설명 */
  footer?: string;
  /** `SettingsRow` 목록 */
  children: ReactNode;
};

/** 제목·푸터를 행 레이블(SettingsRow 의 paddingHorizontal)과 같은 선에 맞춘다 */
const TEXT_INSET = 16;

export function SettingsSection({ title, footer, children }: SettingsSectionProps) {
  const colors = useAppColors();

  return (
    <View style={[styles.card, { backgroundColor: colors.surfaceMuted }]}>
      <Text
        accessibilityRole="header"
        maxFontSizeMultiplier={1.5}
        style={[styles.title, { color: colors.text }]}>
        {title}
      </Text>

      {children}

      {footer ? (
        <Text maxFontSizeMultiplier={1.6} style={[styles.footer, { color: colors.textMuted }]}>
          {footer}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: CARD_BORDER_RADIUS,
    // 행의 눌림 배경이 라운드 밖으로 삐져나오지 않게 한다
    overflow: 'hidden',
    paddingBottom: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    paddingBottom: 2,
    paddingHorizontal: TEXT_INSET,
    paddingTop: 16,
    ...Platform.select({
      ios: { letterSpacing: -0.3 },
      default: {},
    }),
  },
  footer: {
    fontSize: 12,
    lineHeight: 17,
    paddingHorizontal: TEXT_INSET,
    paddingTop: 6,
  },
});
