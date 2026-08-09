import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

/** `/todo/[id]` — 할 일 상세. TODO: 화면 구현 */
export default function TodoDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <>
      <Stack.Screen options={{ title: '할 일 상세' }} />
      <View style={{ flex: 1 }} accessibilityLabel={`todo-detail-${id}`} />
    </>
  );
}
