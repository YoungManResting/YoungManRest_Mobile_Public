import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { NativeAdCard } from '@/components/ads';
import { TabHeader } from '@/components/navigation/TabHeader';
import { TAB_TITLES } from '@/components/navigation/tabs';
import { HomeWebviewContent } from '@/features/home/HomeWebviewContent';
import { webviewUrl } from '@/features/profile/webview-pages';

/** 홈 탭 — 웹뷰 전용 홈 루트(`/webview/home`)를 표시한다. */
export default function HomeScreen() {
  const router = useRouter();
  const handleOpenPost = useCallback(
    (category: string, slug: string) => {
      router.navigate('/community');
      router.push({ pathname: '/community/[slug]', params: { category, slug } });
    },
    [router]
  );

  return (
    <View style={styles.screen}>
      <TabHeader title={TAB_TITLES.home} />
      <View style={styles.main}>
        <ScrollView contentContainerStyle={styles.content}>
          <NativeAdCard />
          <HomeWebviewContent
            url={webviewUrl('/webview/home')}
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
