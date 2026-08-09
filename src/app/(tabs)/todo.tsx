import { View } from 'react-native';

import { TAB_TITLES } from './_constants';
import { TabHeader } from './_components/TabHeader';

/** 할 일 탭 — TODO: 화면 구현 */
export default function TodoScreen() {
  return (
    <View style={{ flex: 1 }}>
      <TabHeader title={TAB_TITLES.todo} />
    </View>
  );
}
