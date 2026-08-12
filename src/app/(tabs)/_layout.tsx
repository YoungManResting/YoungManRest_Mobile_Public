import { NativeTabs } from 'expo-router/unstable-native-tabs';
import { DynamicColorIOS, Platform } from 'react-native';

import { BRAND } from '@/theme';

import { TAB_TITLES } from './_constants';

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
          ? DynamicColorIOS({ light: BRAND.green, dark: BRAND.greenOnDark })
          : BRAND.green
      }>
      <NativeTabs.Trigger name="home">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'house', selected: 'house.fill' }}
          md={{ default: 'home', selected: 'home_filled' }}
        />
        <NativeTabs.Trigger.Label>{TAB_TITLES.home}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="todo" disableAutomaticContentInsets>
        <NativeTabs.Trigger.Icon
          sf={{ default: 'checkmark.circle', selected: 'checkmark.circle.fill' }}
          md={{ default: 'check_circle', selected: 'task_alt' }}
        />
        <NativeTabs.Trigger.Label>{TAB_TITLES.todo}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="study">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'book', selected: 'book.fill' }}
          md={{ default: 'menu_book', selected: 'local_library' }}
        />
        <NativeTabs.Trigger.Label>{TAB_TITLES.study}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="community">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person.2', selected: 'person.2.fill' }}
          md={{ default: 'forum', selected: 'groups' }}
        />
        <NativeTabs.Trigger.Label>{TAB_TITLES.community}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>

      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'person', selected: 'person.fill' }}
          md={{ default: 'person_outline', selected: 'person' }}
        />
        <NativeTabs.Trigger.Label>{TAB_TITLES.profile}</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
