import { Redirect } from 'expo-router';

/** `/` 진입 시 첫 번째 탭(홈)으로 보냄 */
export default function Index() {
  return <Redirect href="/home" />;
}
