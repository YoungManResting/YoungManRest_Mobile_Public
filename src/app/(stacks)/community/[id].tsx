import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

/** `/community/[id]` — 게시글 상세. TODO: 화면 구현 */
export default function CommunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <>
      <Stack.Screen options={{ title: '게시글' }} />
      <View style={{ flex: 1 }} accessibilityLabel={`community-detail-${id}`} />
    </>
  );
}
