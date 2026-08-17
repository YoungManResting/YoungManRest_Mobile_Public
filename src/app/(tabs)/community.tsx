import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { NativeAdCard } from '@/components/ads';
import { TabHeader } from '@/components/navigation/TabHeader';
import { TAB_TITLES } from '@/components/navigation/tabs';
import { CommunityWebviewContent } from '@/features/community/CommunityWebviewContent';
import { webviewUrl } from '@/features/profile/webview-pages';

/** 커뮤니티 탭 — 웹뷰 전용 커뮤니티 루트(`/webview/community`)를 표시한다. */
export default function CommunityScreen() {
  const router = useRouter();
  const handleOpenPost = useCallback(
    (category: string, slug: string) => {
      router.push({ pathname: '/community/[slug]', params: { category, slug } });
    },
    [router]
  );

  return (
    <View style={styles.screen}>
      <TabHeader title={TAB_TITLES.community} />
      <View style={styles.main}>
        <ScrollView contentContainerStyle={styles.content}>
          <NativeAdCard />
          <CommunityWebviewContent
            url={webviewUrl('/webview/community')}
            onOpenPost={handleOpenPost}
          />
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  main: {
    flex: 1,
  },
  content: {
    gap: 12,
    paddingBottom: 28,
    paddingHorizontal: 20,
  },
});
