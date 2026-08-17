import { Host, Icon } from '@expo/ui';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';

import { TabScreen } from '@/components/navigation/TabScreen';
import { TAB_TITLES } from '@/components/navigation/tabs';
import { TodayTodoScreen } from '@/features/todo/TodayTodoScreen';
import { useAppColors } from '@/theme';

const CALENDAR_ICON = Icon.select({
  ios: 'calendar',
  android: import('@expo/material-symbols/calendar_month.xml'),
});

/** 공통 탭 셸 아래에서 광고와 플랜을 하나의 목록으로 렌더링한다. */
export default function TodoScreen() {
  const router = useRouter();
  const colors = useAppColors();

  return (
    // 광고와 할 일을 하나의 FlatList에서 함께 스크롤하므로 공통 광고 슬롯은 숨긴다.
    <TabScreen
      title={TAB_TITLES.todo}
      scrollable={false}
      showAd={false}
      headerRight={
        <Pressable
          accessibilityHint="과거와 미래의 모든 플랜을 날짜별로 봅니다"
          accessibilityLabel="플랜 목록"
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => router.push('/todo/list')}
          style={({ pressed }) => [styles.calendarButton, pressed && styles.pressed]}>
          <Host matchContents>
            <Icon name={CALENDAR_ICON} size={24} color={colors.text} />
          </Host>
        </Pressable>
      }>
      <TodayTodoScreen />
    </TabScreen>
  );
}

const styles = StyleSheet.create({
  calendarButton: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 44,
  },
  pressed: {
    opacity: 0.55,
  },
});
