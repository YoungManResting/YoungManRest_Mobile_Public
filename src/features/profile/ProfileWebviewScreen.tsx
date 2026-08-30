import * as Linking from 'expo-linking';
import { useCallback, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import {
  WebView,
  type WebViewNavigation,
} from 'react-native-webview';

import { useStackContentTopInset } from '@/components/navigation/StackContentLayout';
import { webviewSessionHeaders } from '@/auth/api';
import { useSession } from '@/auth/session';
import { systemAccent, useAppColors } from '@/theme';

import { ProfileWebviewFallback } from './ProfileWebviewFallback';
import { profileWebviewUrl, webOrigin, type ProfileWebviewSlug } from './webview-pages';

/**
 * 내 정보 탭에서 여는 웹 페이지 뷰어.
 *
 * - 같은 origin(`EXPO_PUBLIC_WEB_BASE_URL`) 문서는 웹뷰 안에서 이동한다.
 * - 다른 origin 의 http(s) 링크와 mailto/tel 등 커스텀 스킴은 앱 밖(시스템 브라우저/기본 앱)
 *   으로 넘겨서, 앱 웹뷰가 임의의 외부 사이트를 품지 않게 한다.
 * - TODO: 로그인이 필요한 페이지(프로필 관리 등)는 백엔드에 웹뷰 세션 전달 방식이 정해지면
 *   요청 헤더/쿠키 주입을 붙인다. 지금은 인증 없이 로드한다.
 */

export type ProfileWebviewScreenProps = {
  slug: ProfileWebviewSlug;
};

export type WebviewScreenProps = {
  url: string | null;
  onMessage?: (data: string) => void;
  disableBounce?: boolean;
};

export function ProfileWebviewScreen({ slug }: ProfileWebviewScreenProps) {
  const { signOut } = useSession();

  const handleMessage = useCallback(
    (data: string) => {
      if (slug === 'mypage' && isLogOutMessage(data)) {
        void signOut().catch(() => undefined);
      }
    },
    [signOut, slug]
  );

  return <WebviewScreen url={profileWebviewUrl(slug)} onMessage={handleMessage} />;
}

/** 같은 서비스 origin의 페이지를 앱 안에서 표시하는 공통 웹뷰. */
export function WebviewScreen({
  url,
  onMessage,
  disableBounce = false,
}: WebviewScreenProps) {
  const colors = useAppColors();
  const topContentInset = useStackContentTopInset();
  const webViewRef = useRef<WebView>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  const origin = webOrigin();
  const retry = useCallback(() => {
    setFailed(false);
    setLoading(true);
    webViewRef.current?.reload();
  }, []);

  /** 웹뷰 내부에서 처리할 요청인지 판단하고, 외부 대상은 앱 밖으로 넘긴다. */
  const shouldLoadInWebView = useCallback(
    (request: WebViewNavigation) => {
      const target = request.url;
      if (!origin || target === 'about:blank' || target.startsWith(origin)) return true;

      // 외부 사이트는 시스템 브라우저로, mailto:/tel:/intent: 등은 해당 앱으로 넘긴다
      Linking.openURL(target).catch(() => undefined);
      return false;
    },
    [origin]
  );

  if (!url) {
    return (
      <ProfileWebviewFallback
        text={'웹 주소가 설정되지 않았습니다.\n앱을 다시 실행하거나 잠시 후 다시 시도해 주세요.'}
      />
    );
  }

  const source = useMemo(() => {
    const sessionHeaders = webviewSessionHeaders();
    return sessionHeaders
      ? {
          uri: webviewSessionUrl(url, origin),
          headers: sessionHeaders,
        }
      : { uri: url };
  }, [origin, url]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <WebView
        ref={webViewRef}
        source={source}
        style={[styles.webview, { backgroundColor: colors.background }]}
        bounces={!disableBounce}
        automaticallyAdjustContentInsets={false}
        contentInset={Platform.OS === 'ios' ? { top: topContentInset } : undefined}
        contentInsetAdjustmentBehavior="never"
        injectedJavaScript={
          Platform.OS === 'android' ? createAndroidTopInsetScript(topContentInset) : undefined
        }
        // 배경이 흰색으로 깜빡이지 않도록 테마 배경을 그대로 쓴다
        containerStyle={{ backgroundColor: colors.background }}
        // origin 만 넣어야 한다 — 경로를 붙이면 모든 요청이 시스템 브라우저로 새어 나간다
        originWhitelist={origin ? [origin] : []}
        onMessage={onMessage ? (event) => onMessage(event.nativeEvent.data) : undefined}
        onShouldStartLoadWithRequest={shouldLoadInWebView}
        overScrollMode={disableBounce ? 'never' : undefined}
        onLoadStart={() => setLoading(true)}
        onLoadEnd={() => setLoading(false)}
        onError={() => setFailed(true)}
        onHttpError={({ nativeEvent }) => {
          if (nativeEvent.statusCode >= 500) setFailed(true);
        }}
        allowsBackForwardNavigationGestures
        // 팝업/새 창 대신 같은 웹뷰에서 열게 한다 (Android)
        setSupportMultipleWindows={false}
        pullToRefreshEnabled
        // 텍스트 크기가 시스템 설정에 휘둘려 레이아웃이 깨지는 것을 막는다
        textZoom={100}
      />

      {loading && !failed ? (
        <View pointerEvents="none" style={styles.overlay}>
          <ActivityIndicator />
        </View>
      ) : null}

      {failed ? (
        <View style={[styles.overlay, { backgroundColor: colors.background }]}>
          <Text style={[styles.message, { color: colors.textMuted }]}>
            페이지를 불러오지 못했습니다.
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={retry}
            style={({ pressed }) => [
              styles.retry,
              { backgroundColor: systemAccent, opacity: pressed ? 0.85 : 1 },
            ]}>
            <Text style={styles.retryLabel}>다시 시도</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

function webviewSessionUrl(url: string, origin: string | null) {
  if (!origin) return url;

  const target = new URL(url);
  const returnTo = `${target.pathname}${target.search}`;
  return `${origin}/api/mobile/auth/webview?returnTo=${encodeURIComponent(returnTo)}`;
}

function isLogOutMessage(value: string) {
  try {
    const message: unknown = JSON.parse(value);
    return (
      typeof message === 'object' &&
      message !== null &&
      'type' in message &&
      message.type === 'logout'
    );
  } catch {
    return false;
  }
}

function createAndroidTopInsetScript(topInset: number) {
  const inset = Math.ceil(topInset);

  return `
    (function () {
      var spacerId = 'rested-native-stack-top-inset';
      var spacer = document.getElementById(spacerId);
      if (!spacer) {
        spacer = document.createElement('div');
        spacer.id = spacerId;
        spacer.setAttribute('aria-hidden', 'true');
        document.body.insertBefore(spacer, document.body.firstChild);
      }
      spacer.style.cssText =
        'height:${inset}px;flex:0 0 ${inset}px;pointer-events:none;';
    })();
    true;
  `;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
  overlay: {
    alignItems: 'center',
    bottom: 0,
    gap: 16,
    justifyContent: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
  retry: {
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  retryLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
