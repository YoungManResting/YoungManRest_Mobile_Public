import { ProfileSettingsScreen } from '@/features/profile/ProfileSettingsScreen';

import { TAB_TITLES } from './_constants';
import { TabScreen } from './_components/TabScreen';

/** 내 정보 탭 — 공통 탭 셸 아래에 설정 섹션 목록을 배치한다. */
export default function ProfileScreen() {
  return (
    <TabScreen title={TAB_TITLES.profile}>
      <ProfileSettingsScreen />
    </TabScreen>
  );
}
