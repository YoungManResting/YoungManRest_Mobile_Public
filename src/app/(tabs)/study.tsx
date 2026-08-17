import { useCallback } from 'react';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, View } from 'react-native';

import { NativeAdCard } from '@/components/ads';
import { TabHeader } from '@/components/navigation/TabHeader';
import { TAB_TITLES } from '@/components/navigation/tabs';
import { webviewUrl } from '@/features/profile/webview-pages';
import { StudyWebviewContent } from '@/features/study/StudyWebviewContent';

/** 스터디 탭 — 웹뷰 전용 스터디 루트(`/webview/study`)를 표시한다. */
export default function StudyScreen() {
  const router = useRouter();
  const handleOpenStudyGroup = useCallback(
    (studyGroup: string) => {
      router.push({ pathname: '/study/[studyGroup]', params: { studyGroup } });
    },
    [router]
  );

  return (
    <View style={styles.screen}>
      <TabHeader title={TAB_TITLES.study} />
      <View style={styles.main}>
        <ScrollView contentContainerStyle={styles.content}>
          <NativeAdCard />
          <StudyWebviewContent
            url={webviewUrl('/webview/study')}
            onOpenStudyGroup={handleOpenStudyGroup}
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
