import * as SecureStore from 'expo-secure-store';

import type { CurrentUser } from './types';

const SESSION_KEY = 'rested-mobile-session';
const SESSION_HEADER = 'X-Auth-Token';

type CsrfToken = {
  headerName: string;
  token: string;
};

let sessionToken: string | null = null;
let sessionExpiredHandler: (() => void) | null = null;

function apiBaseUrl() {
  const value = process.env.EXPO_PUBLIC_API_BASE_URL;
  if (!value) {
    throw new Error('API 주소가 설정되지 않았습니다.');
  }
  return value.replace(/\/+$/, '');
}

async function errorMessage(response: Response) {
  const body = await response.json().catch(() => null);
  return typeof body?.message === 'string' ? body.message : '요청을 처리하지 못했습니다.';
}

/** 모바일 앱의 인증 API가 공통으로 사용하는 요청 함수. */
export async function authenticatedFetch(path: string, init?: RequestInit) {
  if (!sessionToken) {
    throw new Error('로그인이 필요합니다.');
  }
  const method = (init?.method ?? 'GET').toUpperCase();
  const headers = new Headers(init?.headers);
  headers.set(SESSION_HEADER, sessionToken);

  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    const csrfResponse = await fetch(`${apiBaseUrl()}/api/auth/csrf`, {
      headers: { [SESSION_HEADER]: sessionToken },
    });
    if (!csrfResponse.ok) {
      if (csrfResponse.status === 401) await clearSession();
      throw new Error(await errorMessage(csrfResponse));
    }
    const csrf = (await csrfResponse.json()) as CsrfToken;
    headers.set(csrf.headerName, csrf.token);
  }

  const response = await fetch(`${apiBaseUrl()}${path}`, {
    ...init,
    headers,
  });
  if (response.status === 401) await clearSession();
  return response;
}

/** WebView 첫 요청에서만 모바일 세션을 웹 세션으로 교환한다. */
export function webviewSessionHeaders(): Record<string, string> | undefined {
  return sessionToken ? { [SESSION_HEADER]: sessionToken } : undefined;
}

export async function restoreCurrentUser(): Promise<CurrentUser | null> {
  sessionToken = await SecureStore.getItemAsync(SESSION_KEY);
  if (!sessionToken) return null;

  try {
    const response = await authenticatedFetch('/api/users/me');
    if (!response.ok) {
      if (response.status === 401) await clearSession();
      return null;
    }
    const user = (await response.json()) as CurrentUser;
    if (!user.authenticated) {
      await clearSession();
      return null;
    }
    return user;
  } catch {
    return null;
  }
}

export async function exchangeMobileSession(input: {
  code: string;
  state: string;
  codeVerifier: string;
}): Promise<CurrentUser> {
  const response = await fetch(`${apiBaseUrl()}/api/mobile/auth/session`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!response.ok) {
    throw new Error(await errorMessage(response));
  }

  const token = response.headers.get(SESSION_HEADER);
  if (!token) {
    throw new Error('모바일 세션을 발급받지 못했습니다.');
  }
  sessionToken = token;
  await SecureStore.setItemAsync(SESSION_KEY, token);
  return (await response.json()) as CurrentUser;
}

export async function logOut() {
  try {
    if (!sessionToken) return;
    const response = await authenticatedFetch('/api/auth/logout', {
      method: 'POST',
    });
    if (!response.ok) throw new Error(await errorMessage(response));
  } finally {
    await clearSession();
  }
}

async function clearSession() {
  sessionToken = null;
  await SecureStore.deleteItemAsync(SESSION_KEY);
  sessionExpiredHandler?.();
}

/** 인증 만료를 앱 전역 로그인 상태에 반영한다. 루트 SessionProvider만 등록한다. */
export function setSessionExpiredHandler(handler: (() => void) | null) {
  sessionExpiredHandler = handler;
}
