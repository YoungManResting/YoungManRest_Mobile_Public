import { useLocalSearchParams } from 'expo-router';

import { StackScreen } from '@/components/navigation/StackContentLayout';

/** `/todo/[id]` — 할 일 상세. TODO: 화면 구현 */
export default function TodoDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <StackScreen accessibilityLabel={`todo-detail-${id}`} />;
}
