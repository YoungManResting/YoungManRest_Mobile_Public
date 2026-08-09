/**
 * 탭 공통 상수.
 * `_` 접두사 파일이므로 expo-router 가 라우트로 인식하지 않는다.
 *
 * 탭바 라벨(`_layout.tsx`)과 화면 헤더 타이틀(`TabHeader`)이 같은 값을 쓰도록
 * 여기 한 곳에서만 정의한다.
 */

export const TAB_NAMES = ['home', 'todo', 'study', 'community', 'portfolio'] as const;

export type TabName = (typeof TAB_NAMES)[number];

export const TAB_TITLES: Record<TabName, string> = {
  home: '홈',
  todo: '할 일',
  study: '스터디',
  community: '커뮤니티',
  portfolio: '포트폴리오',
};
