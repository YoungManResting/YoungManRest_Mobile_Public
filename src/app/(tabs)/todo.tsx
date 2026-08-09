import { TAB_TITLES } from './_constants';
import { TabScreen } from './_components/TabScreen';

/** 할 일 탭 — TODO: 화면 구현 */
export default function TodoScreen() {
  return <TabScreen title={TAB_TITLES.todo} />;
}
