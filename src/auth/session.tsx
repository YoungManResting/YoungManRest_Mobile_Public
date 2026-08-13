import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { createContext, use, useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

import {
  exchangeMobileSession,
  logOut,
  restoreCurrentUser,
  setSessionExpiredHandler,
} from './api';
import { createMobileLoginRequest } from './pkce';
import type { CurrentUser } from './types';

type SessionContextValue = {
  user: CurrentUser | null;
  loading: boolean;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    restoreCurrentUser()
      .then((nextUser) => {
        if (active) setUser(nextUser);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    setSessionExpiredHandler(() => setUser(null));
    return () => setSessionExpiredHandler(null);
  }, []);

  const signIn = useCallback(async () => {
    const webBaseUrl = process.env.EXPO_PUBLIC_WEB_BASE_URL;
    if (!webBaseUrl) throw new Error('웹 로그인 주소가 설정되지 않았습니다.');

    const { state, codeVerifier, codeChallenge } = await createMobileLoginRequest();
    const redirectUri = Linking.createURL('auth/callback');
    const query = new URLSearchParams({
      state,
      code_challenge: codeChallenge,
      redirect_uri: redirectUri,
    });
    const loginUrl = `${webBaseUrl.replace(/\/+$/, '')}/webview/login?${query}`;
    const result = await WebBrowser.openAuthSessionAsync(loginUrl, redirectUri);

    if (result.type !== 'success') return;
    const callback = new URL(result.url);
    if (callback.searchParams.get('state') !== state) {
      throw new Error('로그인 응답을 확인하지 못했습니다.');
    }
    if (callback.searchParams.has('error')) {
      throw new Error('소셜 로그인에 실패했습니다.');
    }
    const code = callback.searchParams.get('code');
    if (!code) throw new Error('로그인 승인 코드를 받지 못했습니다.');

    const nextUser = await exchangeMobileSession({ code, state, codeVerifier });
    setUser(nextUser);
  }, []);

  const signOut = useCallback(async () => {
    await logOut();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, signIn, signOut }),
    [loading, signIn, signOut, user],
  );
  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession() {
  const value = use(SessionContext);
  if (!value) throw new Error('useSession must be used within SessionProvider');
  return value;
}
