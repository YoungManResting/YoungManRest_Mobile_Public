import { useLocalSearchParams } from 'expo-router';

import { StackScreen } from '@/components/navigation/StackContentLayout';

/** `/community/[id]` — 게시글 상세. TODO: 화면 구현 */
export default function CommunityDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <StackScreen accessibilityLabel={`community-detail-${id}`} />;
}
