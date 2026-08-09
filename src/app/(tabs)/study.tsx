import { View } from 'react-native';

import { TAB_TITLES } from './_constants';
import { TabHeader } from './_components/TabHeader';

/** 스터디 탭 — TODO: 화면 구현 */
export default function StudyScreen() {
  return (
    <View style={{ flex: 1 }}>
      <TabHeader title={TAB_TITLES.study} />
    </View>
  );
}
