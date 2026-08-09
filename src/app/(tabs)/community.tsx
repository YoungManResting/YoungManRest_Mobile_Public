import { View } from 'react-native';

import { useAppColors } from '@/theme';

import { TAB_TITLES } from './_constants';
import { TabHeader } from './_components/TabHeader';

/** 커뮤니티 탭 — TODO: 화면 구현 */
export default function CommunityScreen() {
  const colors = useAppColors();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <TabHeader title={TAB_TITLES.community} />
    </View>
  );
}
