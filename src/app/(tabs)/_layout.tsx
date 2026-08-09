import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { DynamicColorIOS, Platform } from 'react-native';

const BRAND_COLOR = '#2DA54E';

/**
 * SDK 57 네이티브 탭바 (expo-router/unstable-native-tabs)
 * - iOS: UITabBarController (iOS 26 liquid glass 포함)
 * - Android: Material BottomNavigationView (탭 최대 5개 제한 — 현재 정확히 5개)
 *
 * 아이콘은 시스템 심볼 사용: iOS = SF Symbols(sf), Android = Material Symbols(md)
 */
export default function TabsLayout() {
  return (
    <NativeTabs
      tabBarRespectsIMEInsets
      tintColor={
        Platform.OS === 'ios'
          ? DynamicColorIOS({ light: BRAND_COLOR, dark: '#5FD37F' })
          : BRAND_COLOR
      }>
      <NativeTabs.Trigger name="home">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'house', selected: 'house.fill' }}
          md={{ default: 'home', selected: 'home_filled' }}
        />
        <NativeTabs.Trigger.Label>홈</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="todo">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'checkmark.circle', selected: 'checkmark.circle.fill' }}
          md={{ default: 'check_circle', selected: 'task_alt' }}
        />
        <NativeTabs.Trigger.Label>할 일</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="study">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'book', selected: 'book.fill' }}
          md={{ default: 'menu_book', selected: 'local_library' }}
        />
        <NativeTabs.Trigger.Label>스터디</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="community">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person.2', selected: 'person.2.fill' }}
          md={{ default: 'forum', selected: 'groups' }}
        />
        <NativeTabs.Trigger.Label>커뮤니티</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person', selected: 'person.fill' }}
          md={{ default: 'person_outline', selected: 'person' }}
        />
        <NativeTabs.Trigger.Label>내 정보</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
