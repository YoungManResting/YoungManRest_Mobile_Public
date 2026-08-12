import { Stack, useLocalSearchParams } from 'expo-router';

import { ProfileWebviewScreen } from '@/features/profile/ProfileWebviewScreen';
import {
  PROFILE_WEBVIEW_PAGES,
  WEBVIEW_PARAM,
  isProfileWebviewSlug,
} from '@/features/profile/webview-pages';
import { ProfileWebviewFallback } from '@/features/profile/ProfileWebviewFallback';

/**
 * `/profile/<슬러그>` — 내 정보 탭에서 여는 웹 페이지(마이페이지·약관·정책·문의).
 *
 * 슬러그는 `PROFILE_WEBVIEW_PAGES` 에 정의된 값만 허용한다. 딥링크 등으로 알 수 없는 값이
 * 들어오면 웹뷰를 띄우지 않고 안내만 표시한다.
 */
export default function ProfileWebviewRoute() {
  const params = useLocalSearchParams<Record<typeof WEBVIEW_PARAM, string>>();
  const slug = params[WEBVIEW_PARAM];

  if (!isProfileWebviewSlug(slug)) {
    return (
      <>
        <Stack.Screen options={{ title: '' }} />
        <ProfileWebviewFallback />
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ title: PROFILE_WEBVIEW_PAGES[slug].title }} />
      <ProfileWebviewScreen slug={slug} />
    </>
  );
}
