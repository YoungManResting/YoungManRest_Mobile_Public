import { Stack } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Linking, Switch } from 'react-native';

import { StackScreen } from '@/components/navigation/StackContentLayout';
import { formatReminderTime } from '@/features/notifications/daily-reminder';
import { useNotificationStore } from '@/features/notifications/NotificationStore';
import { BRAND_GREEN, useAppColors } from '@/theme';

import { SettingsRow } from './SettingsRow';

/**
 * `/profile/notification` — 알림 관리.
 *
 * 아침 알림 한 줄(레이블 · 발송 시각 · 토글)만 둔다. 항목이 하나뿐이라 섹션 카드로 감싸지 않고
 * 화면 배경 위에 행만 올린다. 좌우 여백은 `SettingsRow` 가 갖고 있다.
 * 권한이 거부되어 켤 수 없을 때만 대화상자로 시스템 설정으로 보낸다.
 */

const REMINDER_TIME_LABEL = formatReminderTime();

export function NotificationSettingsScreen() {
  const colors = useAppColors();
  const { enabled, initializing, setEnabled } = useNotificationStore();
  /** 권한 요청·예약이 진행되는 동안 토글 연타를 막는다 */
  const [pending, setPending] = useState(false);

  const handleToggle = useCallback(
    (next: boolean) => {
      if (pending) return;

      setPending(true);
      void setEnabled(next)
        .then((applied) => {
          if (next && !applied) {
            Alert.alert('알림 권한이 필요합니다', '설정 앱에서 쉬었음의 알림을 허용해 주세요.', [
              { style: 'cancel', text: '나중에' },
              { text: '설정 열기', onPress: () => void Linking.openSettings() },
            ]);
          }
        })
        .catch((error: unknown) => {
          console.warn('[notifications] 아침 알림 설정 실패', error);
          Alert.alert('알림 설정 실패', '잠시 후 다시 시도해 주세요.');
        })
        .finally(() => {
          setPending(false);
        });
    },
    [pending, setEnabled],
  );

  return (
    <StackScreen>
      <Stack.Screen options={{ headerTitle: '알림 관리' }} />

      <SettingsRow
        label="아침 알림"
        value={REMINDER_TIME_LABEL}
        accessory={
          <Switch
            value={enabled}
            onValueChange={handleToggle}
            disabled={initializing || pending}
            accessibilityLabel={`아침 알림, ${REMINDER_TIME_LABEL}`}
            trackColor={{ false: colors.border, true: BRAND_GREEN }}
            ios_backgroundColor={colors.border}
          />
        }
      />
    </StackScreen>
  );
}
