import { Stack } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, SectionList, StyleSheet, Text, View } from 'react-native';

import { NativeAdCard } from '@/components/ads';
import { useStackContentTopInset } from '@/components/navigation/StackContentLayout';
import { systemAccent, useAppColors } from '@/theme';

import { dateKey, formatFullDate, startOfDay } from './date-utils';
import { TODO_CONTENT_INSET, TodoPlanRow } from './TodoPlanRow';
import { TodoComposerSheet } from './TodoComposerSheet';
import { useTodoStore } from './TodoStore';
import type { TodoDraft, TodoItem } from './types';

type TodoDateSection = {
  key: string;
  title: string;
  progress: number;
  data: TodoItem[];
};

function makeSections(items: TodoItem[]): TodoDateSection[] {
  const grouped = new Map<string, { date: Date; items: TodoItem[] }>();

  for (const item of items) {
    const normalizedDate = startOfDay(item.date);
    const key = dateKey(normalizedDate);
    const group = grouped.get(key);
    if (group) {
      group.items.push(item);
    } else {
      grouped.set(key, { date: normalizedDate, items: [item] });
    }
  }

  return [...grouped.entries()]
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, group]) => {
      const completedCount = group.items.filter((item) => item.isCompleted).length;
      return {
        key,
        title: formatFullDate(group.date),
        progress: group.items.length ? completedCount / group.items.length : 0,
        data: group.items,
      };
    });
}

/** 과거부터 미래까지 플랜이 존재하는 모든 날짜를 보여주는 목록 화면. */
export function TodoAllDatesScreen() {
  const colors = useAppColors();
  const topInset = useStackContentTopInset();
  const { items, saveTodo, toggleTodo, deleteTodo } = useTodoStore();
  const [editingItem, setEditingItem] = useState<TodoItem | null>(null);
  const [composerVisible, setComposerVisible] = useState(false);
  const sections = useMemo(() => makeSections(items), [items]);
  const isDark = colors.background !== '#FFFFFF';

  const openComposer = (item: TodoItem) => {
    setEditingItem(item);
    setComposerVisible(true);
  };

  const showActions = (item: TodoItem) => {
    Alert.alert(item.title, undefined, [
      { text: '삭제', style: 'destructive', onPress: () => deleteTodo(item.id) },
      { text: '취소', style: 'cancel' },
    ]);
  };

  const handleSave = (draft: TodoDraft) => {
    saveTodo(editingItem?.id ?? null, draft);
  };

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ headerTitle: '목록' }} />
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        contentContainerStyle={[styles.content, { paddingTop: topInset }]}
        showsVerticalScrollIndicator
        stickySectionHeadersEnabled
        ListHeaderComponent={<NativeAdCard style={styles.ad} />}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: colors.textMuted }]}>등록된 플랜이 없습니다.</Text>
        }
        renderSectionHeader={({ section }) => (
          <View style={[styles.sectionHeader, { backgroundColor: colors.background }]}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{section.title}</Text>
            <ActivityIndicator
              accessibilityLabel={`할 일 ${Math.round(section.progress * 100)}% 완료`}
              color={systemAccent}
              size="small"
            />
          </View>
        )}
        renderItem={({ item, index, section }) => (
          <TodoPlanRow
            item={item}
            textColor={colors.text}
            mutedColor={colors.textMuted}
            isLast={index === section.data.length - 1}
            onToggle={toggleTodo}
            onOpen={openComposer}
            onRequestActions={showActions}
          />
        )}
      />

      <TodoComposerSheet
        visible={composerVisible}
        initialItem={editingItem}
        isDark={isDark}
        onDismiss={() => {
          setComposerVisible(false);
          setEditingItem(null);
        }}
        onSubmit={handleSave}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    paddingBottom: 40,
  },
  ad: {
    marginBottom: 12,
    marginHorizontal: TODO_CONTENT_INSET,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingBottom: 8,
    paddingHorizontal: TODO_CONTENT_INSET,
    paddingTop: 16,
  },
  sectionTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '700',
  },
  empty: {
    paddingHorizontal: TODO_CONTENT_INSET,
    paddingVertical: 40,
    textAlign: 'center',
  },
});
