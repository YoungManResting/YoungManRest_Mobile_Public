import { Stack } from 'expo-router';
import { BlurTargetView } from 'expo-blur';
import { useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  STACK_HEADER_CONTENT_HEIGHT,
  StackHeader,
} from '@/components/navigation/StackHeader';
import { StackContentInsetProvider } from '@/components/navigation/StackContentLayout';

/**
 * 탭 위로 push 되는 하위 화면들의 스택.
 * 라우팅 골격만 잡아둔 상태이며, 각 섹션 폴더에 파일을 추가하면
 * `/<섹션>/<파일명>` 경로로 자동 등록된다.
 *
 * 주의: 섹션 폴더에 `index.tsx` 를 두면 `(tabs)/<섹션>.tsx` 와 경로가 충돌한다.
 */
export default function StacksLayout() {
  const blurTargetRef = useRef<View | null>(null);
  const insets = useSafeAreaInsets();
  const contentTopInset = insets.top + STACK_HEADER_CONTENT_HEIGHT;

  return (
    <Stack
      screenOptions={{
        header: ({ navigation, options }) => (
          <StackHeader
            blurTarget={blurTargetRef}
            onBack={navigation.goBack}
            safeAreaTop={insets.top}
            title={typeof options.headerTitle === 'string' ? options.headerTitle : undefined}
          />
        ),
        headerTransparent: true,
      }}
      screenLayout={({ children }) => (
        <StackContentInsetProvider topInset={contentTopInset}>
          <BlurTargetView ref={blurTargetRef} style={styles.screen}>
            {children}
          </BlurTargetView>
        </StackContentInsetProvider>
      )}
    />
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
});
