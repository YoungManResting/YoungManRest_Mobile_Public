import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { useAppColors } from '@/theme';

import { createMockTodayTodos } from './mock-data';
import { NativeTodoFab } from './NativeTodoFab';
import { TodoPlanList } from './TodoPlanList';
import { TodoComposerSheet } from './TodoComposerSheet';
import type { TodoDraft, TodoItem } from './types';

type DeferredTodo = {
  item: TodoItem;
  index: number;
};

/** 네이티브 탭 바의 버튼 영역 높이. 홈 인디케이터 inset은 별도로 더한다. */
const TAB_BAR_CONTENT_HEIGHT = 56;
const FAB_TAB_BAR_GAP = 24;

function formatToday(date: Date) {
  const weekday = new Intl.DateTimeFormat('ko-KR', { weekday: 'long' }).format(date);
  return `${date.getFullYear()}년 ${date.getMonth() + 1}월 ${date.getDate()}일 · ${weekday}`;
}

function createId() {
  return `mock-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/** 공통 TabScreen의 헤더·광고·배경 아래에 들어가는 TODO 전용 네이티브 콘텐츠. */
export function TodayTodoScreen() {
  const colors = useAppColors();
  const [items, setItems] = useState(createMockTodayTodos);
  const [composerVisible, setComposerVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<TodoItem | null>(null);
  const [deferredTodo, setDeferredTodo] = useState<DeferredTodo | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const completedCount = items.filter((item) => item.isCompleted).length;
  const progress = items.length ? completedCount / items.length : 0;
  const dateLabel = useMemo(() => formatToday(new Date()), []);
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

  const toggleTodo = useCallback((id: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, isCompleted: !item.isCompleted } : item
      )
    );
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const deferTodo = useCallback(
    (id: string) => {
      setItems((current) => {
        const index = current.findIndex((item) => item.id === id);
        if (index < 0) return current;
        setDeferredTodo({ item: current[index], index });
        dismissToastLater();
        return current.filter((item) => item.id !== id);
      });
    },
    [dismissToastLater]
  );

  const undoDefer = useCallback(() => {
    if (!deferredTodo) return;
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setItems((current) => {
      const restored = [...current];
      restored.splice(Math.min(deferredTodo.index, restored.length), 0, deferredTodo.item);
      return restored;
    });
    setDeferredTodo(null);
  }, [deferredTodo]);

  const openEditComposer = (item: TodoItem) => {
    setEditingItem(item);
    setComposerVisible(true);
  };

  const saveTodo = (draft: TodoDraft) => {
    if (editingItem) {
      setItems((current) =>
        current.map((item) => (item.id === editingItem.id ? { ...item, ...draft } : item))
      );
      return;
    }

    setItems((current) => [
      ...current,
      { ...draft, id: createId(), isCompleted: false },
    ]);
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
        items={items}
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
        onSubmit={saveTodo}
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
    right: 0,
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
