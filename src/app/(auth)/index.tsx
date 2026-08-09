import { StatusBar } from 'expo-status-bar';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';

import { AuthLandingLayout } from '@/components/auth/AuthLandingLayout';

/**
 * 인증 진입 화면.
 *
 * 실제 인증 흐름이 준비되면 handleContinue 에서 OAuth 세션을 시작하고,
 * 성공한 인증 상태에 따라 루트 Stack.Protected 가 (tabs) 화면을 열도록 연결한다.
 */
export default function LoginScreen() {
  const handleContinue = () => {
    Alert.alert('로그인 준비 중', '인증 기능을 연결한 뒤 계속하기 버튼을 사용할 수 있습니다.');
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
