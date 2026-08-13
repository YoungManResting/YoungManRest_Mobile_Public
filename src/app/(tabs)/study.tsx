import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NativeAdCard } from '@/components/ads';
import { StudyWebviewContent } from '@/features/study/StudyWebviewContent';
import { webviewUrl } from '@/features/profile/webview-pages';

import { TAB_TITLES } from './_constants';
import { TabHeader } from './_components/TabHeader';

/** 스터디 탭 — 웹뷰 전용 스터디 루트(`/webview/study`)를 표시한다. */
export default function StudyScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <TabHeader title={TAB_TITLES.study} />
      <SafeAreaView edges={{ bottom: true }} insetType="all" style={styles.main}>
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <NativeAdCard />
          <StudyWebviewContent url={webviewUrl('/webview/study')} />
        </ScrollView>
      </SafeAreaView>
      <View
        pointerEvents="box-none"
        style={[styles.createButtonLayer, { bottom: insets.bottom + 12 }]}>
        <Pressable
          accessibilityLabel="새 스터디 만들기"
          accessibilityRole="button"
          style={({ pressed }) => [
            styles.createButton,
            { opacity: pressed ? 0.85 : 1 },
          ]}>
          <Text style={styles.createButtonLabel}>새 스터디 만들기</Text>
        </Pressable>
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
    paddingBottom: 76,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  createButtonLayer: {
    left: 20,
    position: 'absolute',
    right: 20,
  },
  createButton: {
    alignItems: 'center',
    backgroundColor: '#0078D4',
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
  },
  createButtonLabel: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
