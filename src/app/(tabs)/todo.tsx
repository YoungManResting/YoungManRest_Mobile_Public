import { TodayTodoScreen } from '@/features/todo/TodayTodoScreen';

import { TAB_TITLES } from './_constants';
import { TabScreen } from './_components/TabScreen';

/** 공통 탭 셸 아래의 플랜 리스트·FAB·입력 시트만 Expo UI 네이티브로 구성한다. */
export default function TodoScreen() {
  return (
    <TabScreen title={TAB_TITLES.todo}>
      <TodayTodoScreen />
    </TabScreen>
  );
}
