import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppColors } from '@/theme';

import { addDays, formatFullDate, isSameDay, startOfDay } from './date-utils';
import { NativeTodoFab } from './NativeTodoFab';
import { TodoPlanList } from './TodoPlanList';
import { TodoComposerSheet } from './TodoComposerSheet';
import { useTodoStore } from './TodoStore';
import type { TodoDraft, TodoItem } from './types';

type DeferredTodo = {
  id: string;
  originalDate: Date;
};

/** 네이티브 탭 바의 버튼 영역 높이. */
const TAB_BAR_CONTENT_HEIGHT = 56;
const FAB_TAB_BAR_GAP = 24;

/** 공통 TabScreen의 헤더·광고·배경 아래에 들어가는 TODO 전용 네이티브 콘텐츠. */
export function TodayTodoScreen() {
  const colors = useAppColors();
  const { items, saveTodo, toggleTodo, deleteTodo, moveTodo } = useTodoStore();
  const [composerVisible, setComposerVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<TodoItem | null>(null);
  const [deferredTodo, setDeferredTodo] = useState<DeferredTodo | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const today = useMemo(() => startOfDay(new Date()), []);
  const todayItems = useMemo(
    () => items.filter((item) => isSameDay(item.date, today)),
    [items, today]
  );
  const completedCount = todayItems.filter((item) => item.isCompleted).length;
  const progress = todayItems.length ? completedCount / todayItems.length : 0;
  const dateLabel = useMemo(() => formatFullDate(today), [today]);
  const isDark = colors.background !== '#FFFFFF';

  const dismissToastLater = useCallback(() => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setDeferredTodo(null), 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const deferTodo = useCallback(
    (id: string) => {
      const item = items.find((candidate) => candidate.id === id);
      if (!item) return;

      setDeferredTodo({ id, originalDate: item.date });
      moveTodo(id, addDays(today, 1));
      dismissToastLater();
    },
    [dismissToastLater, items, moveTodo, today]
  );

  const undoDefer = useCallback(() => {
    if (!deferredTodo) return;
    if (toastTimer.current) clearTimeout(toastTimer.current);
    moveTodo(deferredTodo.id, deferredTodo.originalDate);
    setDeferredTodo(null);
  }, [deferredTodo, moveTodo]);

  const openEditComposer = (item: TodoItem) => {
    setEditingItem(item);
    setComposerVisible(true);
  };

  const handleSaveTodo = (draft: TodoDraft) => {
    saveTodo(editingItem?.id ?? null, draft);
  };

  const showNativeActions = (item: TodoItem) => {
    Alert.alert(item.title, undefined, [
      { text: '내일로', onPress: () => deferTodo(item.id) },
      { text: '삭제', style: 'destructive', onPress: () => deleteTodo(item.id) },
      { text: '취소', style: 'cancel' },
    ]);
  };

  return (
    <View style={styles.content}>
      <TodoPlanList
        items={todayItems}
        dateLabel={dateLabel}
        progress={progress}
        backgroundColor={colors.background}
        textColor={colors.text}
        mutedColor={colors.textMuted}
        onToggle={toggleTodo}
        onOpen={openEditComposer}
        onRequestActions={showNativeActions}
      />

      {deferredTodo ? (
        <View pointerEvents="box-none" style={styles.toastLayer}>
          <View style={styles.toast}>
            <Text style={styles.toastMessage}>내일로 미뤘어요</Text>
            <Pressable onPress={undoDefer} hitSlop={10}>
              <Text style={styles.toastUndo}>되돌리기</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      <View
        pointerEvents="box-none"
        style={[styles.fab, { bottom: TAB_BAR_CONTENT_HEIGHT + FAB_TAB_BAR_GAP }]}>
        <NativeTodoFab
          onPress={() => {
            setEditingItem(null);
            setComposerVisible(true);
          }}
        />
      </View>

      <TodoComposerSheet
        visible={composerVisible}
        initialItem={editingItem}
        isDark={isDark}
        onDismiss={() => {
          setComposerVisible(false);
          setEditingItem(null);
        }}
        onSubmit={handleSaveTodo}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  fab: {
    elevation: 2,
    position: 'absolute',
    right: 20,
    zIndex: 2,
  },
  toastLayer: {
    alignItems: 'center',
    left: 0,
    position: 'absolute',
    right: 0,
    top: 12,
    zIndex: 20,
  },
  toast: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.88)',
    borderRadius: 24,
    flexDirection: 'row',
    gap: 14,
    maxWidth: 420,
    paddingHorizontal: 18,
    paddingVertical: 13,
    width: '90%',
  },
  toastMessage: {
    color: '#FFFFFF',
    flex: 1,
    fontSize: 14,
    fontWeight: '600',
  },
  toastUndo: {
    color: '#FF9500',
    fontSize: 14,
    fontWeight: '800',
  },
});
