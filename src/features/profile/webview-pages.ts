import type { Href } from 'expo-router';

/**
 * 내 정보 탭에서 웹뷰로 여는 웹 페이지 정의.
 *
 * 네이티브로 다시 만들 필요가 없는 문서·설정 화면은 웹(`EXPO_PUBLIC_WEB_BASE_URL`)을 그대로
 * 재사용한다. 라우트 파라미터로 임의의 URL 을 받지 않고 여기 정의된 슬러그만 허용해서,
 * 딥링크로 외부 주소가 앱 웹뷰에 로드되는 것을 막는다.
 */

export const PROFILE_WEBVIEW_PAGES = {
  mypage: { title: '프로필 관리' },
  terms: { title: '서비스 이용 약관' },
  policy: { title: '개인정보 처리방침' },
  support: { title: '피드백 보내기' },
} as const;

/** 웹 경로와 1:1 로 대응하는 슬러그 (`mypage` → `{웹 주소}/mypage`) */
export type ProfileWebviewSlug = keyof typeof PROFILE_WEBVIEW_PAGES;

/** 라우트 파일명(`[webview-url].tsx`)에서 오는 파라미터 키 */
export const WEBVIEW_PARAM = 'webview-url';

export function isProfileWebviewSlug(value: unknown): value is ProfileWebviewSlug {
  return typeof value === 'string' && value in PROFILE_WEBVIEW_PAGES;
}

/** 웹 서비스 origin. 없으면 설정 누락이므로 null 을 돌려주고 화면에서 안내한다. */
export function webBaseUrl(): string | null {
  const value = process.env.EXPO_PUBLIC_WEB_BASE_URL;
  return value ? value.replace(/\/+$/, '') : null;
}

/** 웹뷰에 로드할 절대 주소 */
export function profileWebviewUrl(slug: ProfileWebviewSlug): string | null {
  const base = webBaseUrl();
  return base ? `${base}/${slug}` : null;
}

/** `router.push()` 에 넘기는 링크 — 라우트 경로를 한곳에서만 알게 한다. */
export function profileWebviewHref(slug: ProfileWebviewSlug): Href {
  return { pathname: '/profile/[webview-url]', params: { [WEBVIEW_PARAM]: slug } };
}
