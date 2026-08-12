import { useLocalSearchParams } from 'expo-router';

import { StackScreen } from '@/components/navigation/StackContentLayout';

/** `/study/[id]` — 스터디 상세. TODO: 화면 구현 */
export default function StudyDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return <StackScreen accessibilityLabel={`study-detail-${id}`} />;
}
