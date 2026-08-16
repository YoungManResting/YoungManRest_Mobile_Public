import { TodayTodoScreen } from '@/features/todo/TodayTodoScreen';

import { TAB_TITLES } from './_constants';
import { TabScreen } from './_components/TabScreen';

/** 공통 탭 셸 아래에서 광고와 플랜을 하나의 목록으로 렌더링한다. */
export default function TodoScreen() {
  return (
    // 광고와 할 일을 하나의 FlatList에서 함께 스크롤하므로 공통 광고 슬롯은 숨긴다.
    <TabScreen title={TAB_TITLES.todo} scrollable={false} showAd={false}>
      <TodayTodoScreen />
    </TabScreen>
  );
}
