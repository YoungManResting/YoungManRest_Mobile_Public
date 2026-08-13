import type { Href } from 'expo-router';

/**
 * 내 정보 탭에서 웹뷰로 여는 웹 페이지 정의.
 *
 * 네이티브로 다시 만들 필요가 없는 문서·설정 화면은 웹(`EXPO_PUBLIC_WEB_BASE_URL`)을 그대로
 * 재사용한다. 프론트엔드에서 웹뷰 전용 레이아웃이 적용되는 경로는 `(webview)` 라우트 그룹
 * 아래의 `/webview/*` 이므로 반드시 이 접두사를 붙인다(`/mypage` 같은 일반 경로는 웹 헤더·
 * 푸터가 함께 렌더된다).
 *
 * 라우트 파라미터로 임의의 URL 을 받지 않고 여기 정의된 슬러그만 허용해서, 딥링크로 외부
 * 주소가 앱 웹뷰에 로드되는 것을 막는다.
 */

export const PROFILE_WEBVIEW_PAGES = {
  mypage: { path: '/webview/mypage', title: '프로필 관리' },
  portfolio: { path: '/webview/portfolio', title: '포트폴리오' },
  terms: { path: '/webview/terms', title: '서비스 이용 약관' },
  privacy: { path: '/webview/privacy', title: '개인정보 처리방침' },
  // TODO: 프론트엔드에 /webview/support 페이지가 아직 없다 (추가되면 그대로 동작)
  support: { path: '/webview/support', title: '피드백 보내기' },
} as const;

/**
 * 내 정보 탭에서 여는 웹 페이지 식별자.
 * 모바일 라우트 파라미터 값이자 웹 경로의 마지막 세그먼트와 같다.
 */
export type ProfileWebviewSlug = keyof typeof PROFILE_WEBVIEW_PAGES;

/** 라우트 파일명(`[webview-url].tsx`)에서 오는 파라미터 키 */
export const WEBVIEW_PARAM = 'webview-url';

export function isProfileWebviewSlug(value: unknown): value is ProfileWebviewSlug {
  return typeof value === 'string' && value in PROFILE_WEBVIEW_PAGES;
}

/**
 * 웹 서비스 origin (scheme://host[:port]).
 * 없으면 설정 누락이므로 null 을 돌려주고 화면에서 안내한다.
 *
 * `WebView` 의 `originWhitelist` 는 URL 이 아니라 **origin 문자열**과 매칭되므로
 * (react-native-webview 의 `extractOrigin`) 경로를 붙이면 모든 요청이 화이트리스트를
 * 통과하지 못하고 시스템 브라우저로 새어 나간다. 그래서 경로 없는 origin 만 노출한다.
 */
export function webOrigin(): string | null {
  const value = process.env.EXPO_PUBLIC_WEB_BASE_URL;
  if (!value) return null;
  try {
    return new URL(value).origin;
  } catch {
    return null;
  }
}

/** 웹뷰에 로드할 웹 서비스 내부 경로의 절대 주소 */
export function webviewUrl(path: string): string | null {
  const origin = webOrigin();
  return origin ? `${origin}${path}` : null;
}

/** 웹뷰에 로드할 절대 주소 */
export function profileWebviewUrl(slug: ProfileWebviewSlug): string | null {
  return webviewUrl(PROFILE_WEBVIEW_PAGES[slug].path);
}

/** `router.push()` 에 넘기는 링크 — 라우트 경로를 한곳에서만 알게 한다. */
export function profileWebviewHref(slug: ProfileWebviewSlug): Href {
  return { pathname: '/profile/[webview-url]', params: { [WEBVIEW_PARAM]: slug } };
}
