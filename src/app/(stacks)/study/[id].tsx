import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

/** `/study/[id]` — 스터디 상세. TODO: 화면 구현 */
export default function StudyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <>
      <Stack.Screen options={{ title: '스터디 상세' }} />
      <View style={{ flex: 1 }} accessibilityLabel={`study-detail-${id}`} />
    </>
  );
}
