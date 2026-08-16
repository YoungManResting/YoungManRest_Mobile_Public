import { useLocalSearchParams } from 'expo-router';

import { ProfileWebviewFallback } from '@/features/profile/ProfileWebviewFallback';
import { WebviewScreen } from '@/features/profile/ProfileWebviewScreen';
import { webviewUrl } from '@/features/profile/webview-pages';

/** `/community/[slug]` — 커뮤니티 게시글 상세를 웹뷰 전용 경로로 표시한다. */
export default function CommunityPostScreen() {
  const { category, slug } = useLocalSearchParams<{
    category?: string;
    slug?: string;
  }>();

  if (!category || !slug) {
    return <ProfileWebviewFallback />;
  }

  const path = `/webview/community/${encodeURIComponent(category)}/${encodeURIComponent(slug)}`;
  return <WebviewScreen url={webviewUrl(path)} />;
}
