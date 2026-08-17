import * as Notifications from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import { BRAND_GREEN } from '@/theme';

/**
 * 매일 아침 로컬 알림(서버 푸시 아님).
 *
 * 기기에 예약해 두는 반복 알림이므로 네트워크·푸시 토큰이 필요하지 않고, 오프라인에서도
 * 동작한다. 시각은 항상 **기기 로컬 시간** 기준이라 사용자가 시간대를 옮기면 그 지역의
 * 08:50 에 발송된다.
 *
 * 예약은 고정 식별자(`REMINDER_IDENTIFIER`)로 하나만 유지한다. 같은 식별자로 다시 예약하면
 * 기존 예약을 덮어쓰므로 앱을 여러 번 실행해도 알림이 중복 쌓이지 않는다.
 */

/** 발송 시각 — 기기 로컬 시간 08:50 */
export const REMINDER_HOUR = 8;
export const REMINDER_MINUTE = 50;

/** 예약을 하나만 유지하기 위한 고정 식별자 */
const REMINDER_IDENTIFIER = 'rested-daily-reminder';

/** Android 8+ 는 채널 없이는 알림을 표시할 수 없다 */
const CHANNEL_ID = 'daily-reminder';

/** 사용자가 마지막으로 선택한 on/off 값. 저장된 값이 없으면 최초 실행으로 본다. */
const ENABLED_KEY = 'rested-daily-reminder-enabled';

const REMINDER_CONTENT = {
  title: '좋은 아침!',
  body: '오늘 해야 할 작업을 확인해보세요.',
} as const;

/**
 * 앱이 화면에 떠 있는 동안 알림이 도착했을 때의 표시 방식.
 * 핸들러가 없으면 포그라운드 알림은 조용히 무시된다. 모듈 로드 시점(= React 트리 밖)에
 * 등록해야 알림 도착보다 먼저 준비된다.
 */
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/** 저장된 on/off 값. 아직 선택한 적이 없으면 `null`. */
export async function readReminderPreference(): Promise<boolean | null> {
  try {
    const stored = await SecureStore.getItemAsync(ENABLED_KEY);
    if (stored === null) return null;
    return stored === 'true';
  } catch {
    return null;
  }
}

export async function writeReminderPreference(enabled: boolean): Promise<void> {
  try {
    await SecureStore.setItemAsync(ENABLED_KEY, String(enabled));
  } catch {
    // 저장에 실패해도 이번 세션의 예약 자체는 유효하므로 조용히 넘어간다.
  }
}

/** 현재 알림 권한이 허용되어 있는지. */
export async function hasNotificationPermission(): Promise<boolean> {
  const { granted } = await Notifications.getPermissionsAsync();
  return granted;
}

/**
 * 권한을 요청한다. 이미 허용된 경우에는 시스템 대화상자를 띄우지 않는다.
 * 한 번 거부한 뒤에는 OS 가 다시 묻지 않으므로 그대로 `false` 가 돌아온다.
 */
export async function requestNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  if (!current.canAskAgain) return false;

  const { granted } = await Notifications.requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: false, allowSound: true },
  });

  return granted;
}

/** 사용자가 OS 설정에서 직접 알림을 다시 켜야 하는 상태인지. */
export async function isPermissionBlocked(): Promise<boolean> {
  const { granted, canAskAgain } = await Notifications.getPermissionsAsync();
  return !granted && !canAskAgain;
}

async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;

  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name: '아침 알림',
    description: '매일 아침 오늘 할 작업을 알려줍니다.',
    importance: Notifications.AndroidImportance.DEFAULT,
    lightColor: BRAND_GREEN,
  });
}

/**
 * 매일 08:50 알림을 예약한다. 권한이 없으면 예약하지 않고 `false` 를 돌려준다.
 * 같은 식별자로 덮어쓰므로 여러 번 호출해도 안전하다.
 */
export async function scheduleDailyReminder(): Promise<boolean> {
  if (!(await hasNotificationPermission())) return false;

  await ensureAndroidChannel();
  // 식별자가 같으면 대체되지만, 채널 변경 등으로 남은 예약이 있을 수 있어 먼저 정리한다.
  await Notifications.cancelScheduledNotificationAsync(REMINDER_IDENTIFIER).catch(() => {});

  await Notifications.scheduleNotificationAsync({
    identifier: REMINDER_IDENTIFIER,
    content: {
      ...REMINDER_CONTENT,
      sound: true,
      ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour: REMINDER_HOUR,
      minute: REMINDER_MINUTE,
      ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
    },
  });

  return true;
}

export async function cancelDailyReminder(): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(REMINDER_IDENTIFIER).catch(() => {});
}

/** 예약된 아침 알림이 실제로 남아 있는지 — 저장값과 OS 상태가 어긋났는지 확인용. */
export async function isDailyReminderScheduled(): Promise<boolean> {
  const scheduled = await Notifications.getAllScheduledNotificationsAsync();
  return scheduled.some((request) => request.identifier === REMINDER_IDENTIFIER);
}

/** `08:50` 처럼 화면에 표시할 발송 시각 문자열. */
export function formatReminderTime(): string {
  return `${String(REMINDER_HOUR).padStart(2, '0')}:${String(REMINDER_MINUTE).padStart(2, '0')}`;
}
