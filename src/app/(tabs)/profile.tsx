import { View } from 'react-native';

import { TAB_TITLES } from './_constants';
import { TabHeader } from './_components/TabHeader';

/** 내 정보 탭 — TODO: 화면 구현 */
export default function ProfileScreen() {
  return (
    <View style={{ flex: 1 }}>
      <TabHeader title={TAB_TITLES.profile} />
    </View>
  );
}
