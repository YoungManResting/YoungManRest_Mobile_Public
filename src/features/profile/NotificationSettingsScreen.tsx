import { Stack } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, Linking, Platform, ScrollView, StyleSheet, Switch } from 'react-native';

import { StackScreen } from '@/components/navigation/StackContentLayout';
import { formatReminderTime } from '@/features/notifications/daily-reminder';
import { useNotificationStore } from '@/features/notifications/NotificationStore';
import { BRAND_GREEN, useAppColors } from '@/theme';

import { SettingsRow } from './SettingsRow';
import { SettingsSection } from './SettingsSection';

/**
 * `/profile/notification` — 알림 관리.
 *
 * 지금은 아침 알림 하나뿐이므로 토글 한 개만 둔다. 알림 종류가 늘어나면 같은 섹션에
 * 행을 추가한다.
 *
 * OS 권한이 거부된 상태에서는 앱이 다시 권한을 물을 수 없으므로, 토글 대신 시스템 설정으로
 * 보내는 행을 함께 노출한다.
 */

const REMINDER_DESCRIPTION = `매일 오전 ${formatReminderTime()} (기기 시간 기준)`;

export function NotificationSettingsScreen() {
  const colors = useAppColors();
  const { enabled, initializing, permissionBlocked, setEnabled } = useNotificationStore();
  /** 권한 요청·예약이 진행되는 동안 토글 연타를 막는다 */
  const [pending, setPending] = useState(false);

  const openSystemSettings = useCallback(() => {
    void Linking.openSettings();
  }, []);

  const handleToggle = useCallback(
    (next: boolean) => {
      if (pending) return;

      setPending(true);
      void setEnabled(next)
        .then((applied) => {
          if (next && !applied) {
            Alert.alert(
              '알림 권한이 필요합니다',
              '설정 앱에서 쉬었음의 알림을 허용해 주세요.',
              [
                { style: 'cancel', text: '나중에' },
                { text: '설정 열기', onPress: openSystemSettings },
              ],
            );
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
    [openSystemSettings, pending, setEnabled],
  );

  const footer = permissionBlocked
    ? '기기 설정에서 쉬었음의 알림이 꺼져 있어 알림을 받을 수 없습니다.'
    : enabled
      ? `매일 오전 ${formatReminderTime()}에 오늘 할 작업을 알려드립니다.`
      : '알림을 켜면 매일 아침 오늘 할 작업을 알려드립니다.';

  return (
    <StackScreen>
      <Stack.Screen options={{ headerTitle: '알림 관리' }} />

      <ScrollView contentContainerStyle={styles.content}>
        <SettingsSection title="아침 알림" footer={footer}>
          <SettingsRow
            label="오늘 할 작업 알림"
            description={REMINDER_DESCRIPTION}
            accessory={
              <Switch
                value={enabled}
                onValueChange={handleToggle}
                disabled={initializing || pending}
                accessibilityLabel="오늘 할 작업 알림"
                trackColor={{ false: colors.border, true: BRAND_GREEN }}
                ios_backgroundColor={colors.border}
              />
            }
          />

          {permissionBlocked ? (
            <SettingsRow label="기기 알림 설정 열기" onPress={openSystemSettings} />
          ) : null}
        </SettingsSection>
      </ScrollView>
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  content: {
    // 내 정보 탭(TabScreen)과 같은 좌우 여백·섹션 리듬을 유지한다
    gap: 12,
    paddingBottom: 32,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
});
