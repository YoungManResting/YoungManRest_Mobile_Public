import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { NativeAdCard } from '@/components/ads';
import { systemAccent } from '@/theme';

import { TODO_CONTENT_INSET, TodoPlanRow } from './TodoPlanRow';
import type { TodoItem } from './types';

type TodoPlanListProps = {
  items: TodoItem[];
  dateLabel: string;
  progress: number;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  onToggle: (todoId: number) => void;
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
      keyExtractor={(item) => String(item.todoId)}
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
        <TodoPlanRow
          item={item}
          textColor={textColor}
          mutedColor={mutedColor}
          isLast={index === items.length - 1}
          onToggle={onToggle}
          onOpen={onOpen}
          onRequestActions={onRequestActions}
        />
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
    marginHorizontal: TODO_CONTENT_INSET,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: TODO_CONTENT_INSET,
    paddingTop: 24,
    paddingBottom: 12,
  },
  date: {
    fontSize: 17,
    fontWeight: '700',
  },
});
