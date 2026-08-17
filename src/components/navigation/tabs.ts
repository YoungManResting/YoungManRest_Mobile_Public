/**
 * 탭 공통 상수.
 *
 * 탭바 라벨(`(tabs)/_layout.tsx`)과 화면 헤더 타이틀(`TabHeader`)이 같은 값을 쓰도록
 * 여기 한 곳에서만 정의한다.
 *
 * expo-router 는 `src/app` 안의 모든 `.ts(x)` 를 라우트로 스캔하므로
 * (`_` 접두사는 `_layout` 외에는 예외가 아니다) 라우트가 아닌 파일은 `app` 밖에 둔다.
 */

export const TAB_NAMES = ['home', 'todo', 'study', 'community', 'profile'] as const;

export type TabName = (typeof TAB_NAMES)[number];

export const TAB_TITLES: Record<TabName, string> = {
  home: '홈',
  todo: '할 일',
  study: '스터디',
  community: '커뮤니티',
  profile: '내 정보',
};
