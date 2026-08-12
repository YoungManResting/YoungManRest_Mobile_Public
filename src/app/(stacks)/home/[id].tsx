import { useLocalSearchParams } from 'expo-router';

import { StackScreen } from '@/components/navigation/StackContentLayout';

/** `/home/[id]` — 홈 상세. TODO: 화면 구현  */
export default function HomeDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <StackScreen accessibilityLabel={`home-detail-${id}`} />;
}
