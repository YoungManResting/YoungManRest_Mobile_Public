import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

/** `/portfolio/[id]` — 다른 사용자 포트폴리오. TODO: 화면 구현 */
export default function UserPortfolioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <>
      <Stack.Screen options={{ title: '포트폴리오' }} />
      <View style={{ flex: 1 }} accessibilityLabel={`portfolio-detail-${id}`} />
    </>
  );
}
