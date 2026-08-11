import { StatusBar } from 'expo-status-bar';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';

import { useSession } from '@/auth/session';
import { AuthLandingLayout } from '@/components/auth/AuthLandingLayout';

/**
 * 인증 진입 화면.
 *
 * 계속하기 버튼에서 시스템 인증 브라우저로 로그인 페이지를 연다.
 */
export default function LoginScreen() {
  const { signIn } = useSession();

  const handleContinue = async () => {
    try {
      await signIn();
    } catch (error) {
      Alert.alert(
        '로그인할 수 없습니다',
        error instanceof Error ? error.message : '잠시 후 다시 시도해 주세요.',
      );
    }
  };

  return (
    <>
      <StatusBar hidden />
      <AuthLandingLayout
        footer={
          <Pressable
            accessibilityHint="쉬었음 로그인 절차를 시작합니다"
            accessibilityRole="button"
            accessibilityLabel="계속하기"
            onPress={handleContinue}
            style={({ pressed }) => [
              styles.continueButton,
              pressed && styles.continueButtonPressed,
            ]}>
            <Text style={styles.continueButtonLabel}>계속하기</Text>
          </Pressable>
        }
      />
    </>
  );
}

const styles = StyleSheet.create({
  continueButton: {
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    height: 56,
    justifyContent: 'center',
    marginHorizontal: 32,
  },
  continueButtonPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
  continueButtonLabel: {
    color: '#000000',
    fontSize: 17,
    fontWeight: '600',
    lineHeight: 22,
  },
});
