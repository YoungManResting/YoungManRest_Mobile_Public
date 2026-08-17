import { TabScreen } from '@/components/navigation/TabScreen';
import { TAB_TITLES } from '@/components/navigation/tabs';
import { ProfileSettingsScreen } from '@/features/profile/ProfileSettingsScreen';

/** 내 정보 탭 — 공통 탭 셸 아래에 설정 섹션 목록을 배치한다. */
export default function ProfileScreen() {
  return (
    <TabScreen title={TAB_TITLES.profile}>
      <ProfileSettingsScreen />
    </TabScreen>
  );
}
