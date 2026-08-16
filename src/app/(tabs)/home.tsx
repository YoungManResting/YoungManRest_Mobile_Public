import { ScrollView, StyleSheet, View } from 'react-native';

import { NativeAdCard } from '@/components/ads';
import { HomeWebviewContent } from '@/features/home/HomeWebviewContent';
import { webviewUrl } from '@/features/profile/webview-pages';

import { TAB_TITLES } from './_constants';
import { TabHeader } from './_components/TabHeader';

/** 홈 탭 — 웹뷰 전용 홈 루트(`/webview/home`)를 표시한다. */
export default function HomeScreen() {
  return (
    <View style={styles.screen}>
      <TabHeader title={TAB_TITLES.home} />
      <View style={styles.main}>
        <ScrollView contentContainerStyle={styles.content}>
          <NativeAdCard />
          <HomeWebviewContent url={webviewUrl('/webview/home')} />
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
    paddingTop: 12,
  },
});
