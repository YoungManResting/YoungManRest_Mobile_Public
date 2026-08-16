import { Platform, PlatformColor, type ColorValue } from 'react-native';

/**
 * 현재 플랫폼 테마가 제공하는 기본 강조색.
 *
 * iOS는 시스템 블루, Android는 현재 테마의 accent 속성을 사용한다. 웹은 iOS 기본값과
 * 같은 안전한 fallback을 둔다.
 */
export const systemAccent: ColorValue =
  Platform.OS === 'ios'
    ? PlatformColor('systemBlue')
    : Platform.OS === 'android'
      ? PlatformColor('?attr/colorAccent')
      : '#007AFF';
