import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';

import { NativeAdCard } from '@/components/ads';
import { CommunityWebviewContent } from '@/features/community/CommunityWebviewContent';
import { webviewUrl } from '@/features/profile/webview-pages';

import { TAB_TITLES } from './_constants';
import { TabHeader } from './_components/TabHeader';

/** 커뮤니티 탭 — 웹뷰 전용 커뮤니티 루트(`/webview/community`)를 표시한다. */
export default function CommunityScreen() {
  return (
    <View style={styles.screen}>
      <TabHeader title={TAB_TITLES.community} />
      <SafeAreaView edges={{ bottom: true }} insetType="all" style={styles.main}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <NativeAdCard />
          <CommunityWebviewContent url={webviewUrl('/webview/community')} />
        </ScrollView>
      </SafeAreaView>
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
