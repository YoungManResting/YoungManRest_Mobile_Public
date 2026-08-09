import { TAB_TITLES } from './_constants';
import { TabScreen } from './_components/TabScreen';

/** 내 정보 탭 — TODO: 화면 구현 */
export default function ProfileScreen() {
  return <TabScreen title={TAB_TITLES.profile} />;
}
