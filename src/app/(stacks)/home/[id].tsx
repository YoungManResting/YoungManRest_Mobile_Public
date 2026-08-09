import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

/** `/home/[id]` — 홈 상세. TODO: 화면 구현  */
export default function HomeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <>
      <Stack.Screen options={{ title: '홈 상세' }} />
      <View style={{ flex: 1 }} accessibilityLabel={`home-detail-${id}`} />
    </>
  );
}
