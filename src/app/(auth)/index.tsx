import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { Alert, Pressable, StyleSheet, Text } from 'react-native';

import { AuthLandingLayout } from '@/components/auth/AuthLandingLayout';

/**
 * 인증 진입 화면.
 *
 * 계속하기 버튼에서 시스템 인증 브라우저로 로그인 페이지를 연다.
 */
export default function LoginScreen() {
  const handleContinue = async () => {
    const apiBaseUrl = process.env.EXPO_PUBLIC_API_BASE_URL;

    if (!apiBaseUrl) {
      Alert.alert('로그인 페이지를 열 수 없습니다', 'API 주소가 설정되지 않았습니다.');
      return;
    }

    const loginUrl = `${apiBaseUrl.replace(/\/+$/, '')}/webview/login`;
    await WebBrowser.openAuthSessionAsync(loginUrl);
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
