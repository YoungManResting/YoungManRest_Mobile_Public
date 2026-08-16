import * as Linking from 'expo-linking';
import { useCallback, useMemo, useRef, useState } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, type WebViewNavigation } from 'react-native-webview';

import { webviewSessionHeaders } from '@/auth/api';
import { webOrigin } from '@/features/profile/webview-pages';
import { useAppColors } from '@/theme';

const INITIAL_HEIGHT = 1;

type CommunityPostMessage = {
  type: 'community-post';
  category: string;
  slug: string;
};

/** 네이티브 ScrollView 안에서 문서 높이만큼 확장되는 커뮤니티 WebView. */
export function CommunityWebviewContent({
  url,
  onOpenPost,
}: {
  url: string | null;
  onOpenPost: (category: string, slug: string) => void;
}) {
  const colors = useAppColors();
  const webViewRef = useRef<WebView>(null);
  const [height, setHeight] = useState(INITIAL_HEIGHT);
  const origin = webOrigin();

  const source = useMemo(() => {
    if (!url) return null;

    const sessionHeaders = webviewSessionHeaders();
    return sessionHeaders
      ? {
          uri: webviewSessionUrl(url, origin),
          headers: sessionHeaders,
        }
      : { uri: url };
  }, [origin, url]);

  const shouldLoadInWebView = useCallback(
    (request: WebViewNavigation) => {
      if (!origin || request.url === 'about:blank' || request.url.startsWith(origin)) return true;

      Linking.openURL(request.url).catch(() => undefined);
      return false;
    },
    [origin]
  );

  const handleMessage = useCallback((event: { nativeEvent: { data: string } }) => {
    const { data } = event.nativeEvent;
    const post = parseCommunityPostMessage(data);
    if (post) {
      onOpenPost(post.category, post.slug);
      return;
    }

    const nextHeight = Number(data);
    if (Number.isFinite(nextHeight) && nextHeight > 0) {
      setHeight(Math.ceil(nextHeight));
    }
  }, [onOpenPost]);

  if (!source) return null;

  return (
    <WebView
      ref={webViewRef}
      source={source}
      style={[styles.webview, { backgroundColor: colors.background, height }]}
      containerStyle={{ backgroundColor: colors.background }}
      originWhitelist={origin ? [origin] : []}
      onShouldStartLoadWithRequest={shouldLoadInWebView}
      onMessage={handleMessage}
      injectedJavaScript={CONTENT_HEIGHT_SCRIPT}
      scrollEnabled={false}
      bounces={false}
      nestedScrollEnabled={false}
      setSupportMultipleWindows={false}
      textZoom={100}
    />
  );
}

function parseCommunityPostMessage(value: string): CommunityPostMessage | null {
  try {
    const message: unknown = JSON.parse(value);
    if (
      typeof message === 'object' &&
      message !== null &&
      'type' in message &&
      'category' in message &&
      'slug' in message &&
      message.type === 'community-post' &&
      typeof message.category === 'string' &&
      typeof message.slug === 'string' &&
      message.category.length > 0 &&
      message.slug.length > 0
    ) {
      return message as CommunityPostMessage;
    }
  } catch {
    // 문서 높이 숫자 메시지는 JSON이 아니므로 무시하고 아래에서 처리한다.
  }

  return null;
}

function webviewSessionUrl(url: string, origin: string | null) {
  if (!origin) return url;

  const target = new URL(url);
  const returnTo = `${target.pathname}${target.search}`;
  return `${origin}/api/mobile/auth/webview?returnTo=${encodeURIComponent(returnTo)}`;
}

const CONTENT_HEIGHT_SCRIPT = `
  (function () {
    var sendHeight = function () {
      var height = Math.max(
        document.documentElement.scrollHeight,
        document.body ? document.body.scrollHeight : 0
      );
      window.ReactNativeWebView.postMessage(String(Math.ceil(height)));
    };

    if (document.body && window.ResizeObserver) {
      new ResizeObserver(sendHeight).observe(document.body);
    }
    window.addEventListener('resize', sendHeight);
    requestAnimationFrame(sendHeight);
    setTimeout(sendHeight, 200);
  })();
  true;
`;

const styles = StyleSheet.create({
  webview: {
    width: '100%',
  },
});
