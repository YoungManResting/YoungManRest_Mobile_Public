import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { AppState } from 'react-native';

import {
  cancelDailyReminder,
  hasNotificationPermission,
  isDailyReminderScheduled,
  isPermissionBlocked,
  readReminderPreference,
  requestNotificationPermission,
  scheduleDailyReminder,
  writeReminderPreference,
} from './daily-reminder';

/**
 * 아침 알림 on/off 상태를 앱 전역에서 하나로 관리한다.
 *
 * 상태의 진짜 근원은 두 곳이다 — 사용자가 저장한 선택값(SecureStore)과 OS 권한.
 * 둘 중 하나라도 꺼져 있으면 알림은 오지 않으므로, 화면에 보여주는 `enabled` 는
 * 항상 "저장값 AND 권한 허용" 으로 계산한다. 그래서 사용자가 OS 설정에서 알림을 끄면
 * 앱으로 돌아왔을 때 토글도 함께 꺼진 것으로 보인다.
 *
 * 최초 실행은 켜진 상태로 시작한다(권한 대화상자가 이때 한 번 뜬다). 거부하면
 * 저장값도 off 로 내려 두어 다음 실행에서 다시 묻지 않는다.
 */

type NotificationStoreValue = {
  /** 아침 알림이 실제로 동작하는 상태인지 (저장값 AND 권한) */
  enabled: boolean;
  /** 첫 복원이 끝나기 전 — 토글을 잘못된 값으로 잠깐 보여주지 않도록 쓴다 */
  initializing: boolean;
  /** 권한이 거부되어 앱에서 다시 물을 수 없는 상태 (OS 설정에서만 변경 가능) */
  permissionBlocked: boolean;
  /**
   * 토글 조작. 켤 때 권한이 필요하면 요청하고, 끝까지 허용되지 않으면 `false` 를 돌려준다
   * (호출한 화면이 안내를 띄울 수 있도록).
   */
  setEnabled: (next: boolean) => Promise<boolean>;
};

const NotificationStoreContext = createContext<NotificationStoreValue | null>(null);

export function NotificationProvider({ children }: PropsWithChildren) {
  const [enabled, setEnabledState] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [permissionBlocked, setPermissionBlocked] = useState(false);
  /** 사용자가 저장한 선택값 — 권한과 별개로 기억해 둔다 */
  const preferenceRef = useRef(false);

  // 앱 실행 시 1회: 저장값을 복원하고 예약 상태를 OS 와 맞춘다.
  useEffect(() => {
    let active = true;

    const restore = async () => {
      try {
        const stored = await readReminderPreference();

        // 최초 실행 — 켜진 상태를 기본값으로 두고 권한을 요청한다.
        if (stored === null) {
          const granted = await requestNotificationPermission();
          await writeReminderPreference(granted);
          if (granted) await scheduleDailyReminder();

          if (!active) return;
          preferenceRef.current = granted;
          setEnabledState(granted);
          setPermissionBlocked(!granted);
          return;
        }

        preferenceRef.current = stored;

        if (!stored) {
          // 사용자가 꺼 둔 상태 — 이전 빌드에서 남은 예약이 있으면 정리한다.
          await cancelDailyReminder();
          if (!active) return;
          setEnabledState(false);
          setPermissionBlocked(await isPermissionBlocked());
          return;
        }

        const granted = await hasNotificationPermission();
        if (granted && !(await isDailyReminderScheduled())) {
          // 앱 삭제·기기 이전 등으로 예약만 사라진 경우 다시 걸어 준다.
          await scheduleDailyReminder();
        }
        if (!granted) {
          await cancelDailyReminder();
        }

        if (!active) return;
        setEnabledState(granted);
        setPermissionBlocked(!granted);
      } catch (error: unknown) {
        console.warn('[notifications] 아침 알림 복원 실패', error);
      } finally {
        if (active) setInitializing(false);
      }
    };

    void restore();

    return () => {
      active = false;
    };
  }, []);

  // OS 설정에서 권한을 바꾸고 돌아오는 경로 — 포그라운드 복귀 때마다 권한을 다시 읽는다.
  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;

      void (async () => {
        const granted = await hasNotificationPermission();
        setPermissionBlocked(!granted && (await isPermissionBlocked()));

        if (!preferenceRef.current) return;

        if (granted) {
          if (!(await isDailyReminderScheduled())) await scheduleDailyReminder();
        } else {
          await cancelDailyReminder();
        }
        setEnabledState(granted);
      })();
    });

    return () => subscription.remove();
  }, []);

  const setEnabled = useCallback(async (next: boolean) => {
    if (!next) {
      preferenceRef.current = false;
      setEnabledState(false);
      await writeReminderPreference(false);
      await cancelDailyReminder();
      setPermissionBlocked(await isPermissionBlocked());
      return true;
    }

    const granted = await requestNotificationPermission();
    if (!granted) {
      // 권한이 없으면 켤 수 없다. 저장값은 건드리지 않고 차단 상태만 알린다.
      setEnabledState(false);
      setPermissionBlocked(true);
      return false;
    }

    preferenceRef.current = true;
    await writeReminderPreference(true);
    const scheduled = await scheduleDailyReminder();
    setEnabledState(scheduled);
    setPermissionBlocked(false);
    return scheduled;
  }, []);

  const value = useMemo(
    () => ({ enabled, initializing, permissionBlocked, setEnabled }),
    [enabled, initializing, permissionBlocked, setEnabled],
  );

  return (
    <NotificationStoreContext.Provider value={value}>{children}</NotificationStoreContext.Provider>
  );
}

export function useNotificationStore() {
  const value = useContext(NotificationStoreContext);
  if (!value) throw new Error('useNotificationStore must be used inside NotificationProvider.');
  return value;
}
