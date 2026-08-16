import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { NativeAdCard } from '@/components/ads';
import { systemAccent } from '@/theme';

import type { TodoItem } from './types';

const CONTENT_INSET = 20;

type TodoPlanListProps = {
  items: TodoItem[];
  dateLabel: string;
  progress: number;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  onToggle: (id: string) => void;
  onOpen: (item: TodoItem) => void;
  onRequestActions: (item: TodoItem) => void;
};

/**
 * 광고와 할 일을 같은 FlatList에서 렌더링하는 단일 스크롤 목록.
 * 광고는 목록 헤더이므로 할 일을 스크롤할 때 자연스럽게 함께 이동한다.
 */
export function TodoPlanList({
  items,
  dateLabel,
  progress,
  backgroundColor,
  textColor,
  mutedColor,
  onToggle,
  onOpen,
  onRequestActions,
}: TodoPlanListProps) {
  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      style={[styles.list, { backgroundColor }]}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator
      ListHeaderComponent={
        <>
          <NativeAdCard style={styles.ad} />
          <View style={styles.header}>
            <Text style={[styles.date, { color: mutedColor }]}>{dateLabel}</Text>
            <ActivityIndicator
              accessibilityLabel={`할 일 ${Math.round(progress * 100)}% 완료`}
              color={systemAccent}
              size="small"
            />
          </View>
        </>
      }
      renderItem={({ item, index }) => (
        <View>
          <View style={styles.row}>
            <Pressable
              accessibilityLabel={`${item.title} ${item.isCompleted ? '완료됨' : '미완료'}`}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: item.isCompleted }}
              onPress={() => onToggle(item.id)}
              style={[styles.check, item.isCompleted && { backgroundColor: systemAccent }]}>
              <Text style={styles.checkMark}>{item.isCompleted ? '✓' : ''}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onLongPress={() => onRequestActions(item)}
              onPress={() => onOpen(item)}
              style={styles.titleButton}>
              <Text
                numberOfLines={2}
                style={[
                  styles.title,
                  { color: item.isCompleted ? mutedColor : textColor },
                  item.isCompleted && styles.completed,
                ]}>
                {item.title}
              </Text>
            </Pressable>
          </View>
          {index < items.length - 1 ? <View style={styles.divider} /> : null}
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  content: {
    paddingBottom: 148,
  },
  ad: {
    marginHorizontal: CONTENT_INSET,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: CONTENT_INSET,
    paddingTop: 24,
    paddingBottom: 12,
  },
  date: {
    fontSize: 17,
    fontWeight: '700',
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: CONTENT_INSET,
  },
  check: {
    alignItems: 'center',
    borderColor: '#8E8E93',
    borderRadius: 12,
    borderWidth: 2,
    height: 24,
    justifyContent: 'center',
    width: 24,
  },
  checkMark: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '800',
    lineHeight: 22,
  },
  titleButton: {
    flex: 1,
  },
  title: {
    fontSize: 17,
    lineHeight: 24,
  },
  completed: {
    textDecorationLine: 'line-through',
  },
  divider: {
    backgroundColor: 'rgba(142, 142, 147, 0.20)',
    height: StyleSheet.hairlineWidth,
    marginLeft: CONTENT_INSET + 36,
    marginRight: CONTENT_INSET,
  },
});
