import { View } from 'react-native';

import { TAB_TITLES } from './_constants';
import { TabHeader } from './_components/TabHeader';

/** 홈 탭 — TODO: 화면 구현 */
export default function HomeScreen() {
  return (
    <View style={{ flex: 1 }}>
      <TabHeader title={TAB_TITLES.home} />
    </View>
  );
}
