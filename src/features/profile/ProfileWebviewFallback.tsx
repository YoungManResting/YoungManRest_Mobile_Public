import { StyleSheet, Text, View } from 'react-native';

import { StackScreen } from '@/components/navigation/StackContentLayout';
import { useAppColors } from '@/theme';

/** 웹뷰를 띄울 수 없을 때(알 수 없는 경로, 웹 주소 미설정) 대신 보여주는 안내 화면. */

export type ProfileWebviewFallbackProps = {
  text?: string;
};

export function ProfileWebviewFallback({
  text = '요청한 페이지를 찾을 수 없습니다.',
}: ProfileWebviewFallbackProps) {
  const colors = useAppColors();

  return (
    <StackScreen style={{ backgroundColor: colors.background }}>
      <View style={styles.container}>
        <Text style={[styles.message, { color: colors.textMuted }]}>{text}</Text>
      </View>
    </StackScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  message: {
    fontSize: 15,
    lineHeight: 22,
    textAlign: 'center',
  },
});
