import { useLocalSearchParams } from 'expo-router';

import { ProfileWebviewFallback } from '@/features/profile/ProfileWebviewFallback';
import { WebviewScreen } from '@/features/profile/ProfileWebviewScreen';
import { webviewUrl } from '@/features/profile/webview-pages';

/**
 * `/study/[studyGroup]` — 스터디 상세를 웹뷰 전용 경로로 표시한다.
 * 상단 여백과 뒤로가기는 `(stacks)` 공통 레이아웃의 헤더가 담당한다.
 */
export default function StudyDetailScreen() {
  const { studyGroup } = useLocalSearchParams<{ studyGroup?: string }>();

  if (!studyGroup || !/^\d+$/.test(studyGroup)) {
    return <ProfileWebviewFallback />;
  }

  return (
    <WebviewScreen
      url={webviewUrl(`/webview/study/${encodeURIComponent(studyGroup)}`)}
      disableBounce
    />
  );
}
