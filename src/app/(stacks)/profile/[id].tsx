import { Stack, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';

/** `/profile/[id]` — 다른 사용자 프로필. TODO: 화면 구현 */
export default function UserProfileScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();

  return (
    <>
      <Stack.Screen options={{ title: '프로필' }} />
      <View style={{ flex: 1 }} accessibilityLabel={`profile-detail-${id}`} />
    </>
  );
}
