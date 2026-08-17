import type { ReactNode } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BRAND_GREEN } from '@/theme';

type AuthLandingLayoutProps = {
  footer?: ReactNode;
};

/** 스플래시와 로그인 화면이 공유하는 고정 브랜드 레이아웃. */
export function AuthLandingLayout({ footer }: AuthLandingLayoutProps) {
  return (
    <View style={styles.screen}>
      <View pointerEvents="none" style={styles.brandCenter}>
        <View style={styles.brandStage}>
          <Image
            accessibilityIgnoresInvertColors
            source={require('@/asset/splash-icon.png')}
            style={styles.logo}
          />

          <View style={styles.brandCopy}>
            <Text style={styles.title}>쉬었음</Text>
            <Text style={styles.subtitle}>쉬었음이라 적고, 준비 중이라 읽는다.</Text>
          </View>
        </View>
      </View>

      {footer ? (
        <SafeAreaView edges={['bottom']} style={styles.footerSafeArea}>
          {footer}
        </SafeAreaView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    backgroundColor: BRAND_GREEN,
    flex: 1,
  },
  brandCenter: {
    ...StyleSheet.absoluteFill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandStage: {
    alignItems: 'center',
    height: 214,
    width: '100%',
  },
  logo: {
    height: 214,
    width: 214,
  },
  brandCopy: {
    alignItems: 'center',
    left: 28,
    position: 'absolute',
    right: 28,
    rowGap: 8,
    top: 178,
  },
  title: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.8,
    lineHeight: 41,
    textAlign: 'center',
  },
  subtitle: {
    color: 'rgba(255, 255, 255, 0.88)',
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 26,
    textAlign: 'center',
  },
  footerSafeArea: {
    bottom: 0,
    left: 0,
    paddingBottom: 32,
    position: 'absolute',
    right: 0,
  },
});
