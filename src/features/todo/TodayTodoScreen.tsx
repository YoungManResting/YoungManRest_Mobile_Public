import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';

import { useAppColors } from '@/theme';

import { createMockTodayTodos } from './mock-data';
import { NativePlanList } from './NativePlanList';
import { NativeTodoFab } from './NativeTodoFab';
import { TodoComposerSheet } from './TodoComposerSheet';
import type { TodoDraft, TodoItem } from './types';

type DeferredTodo = {
  item: TodoItem;
  index: number;
};

function formatToday(date: Date) {
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })
    .format(date)
    .replace(/\s/g, ' · ');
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
    <SafeAreaView edges={{ bottom: true }} insetType="all" style={styles.content}>
      <NativePlanList
        items={items}
        dateLabel={dateLabel}
        progress={progress}
        backgroundColor={colors.background}
        textColor={colors.text}
        mutedColor={colors.textMuted}
        tintColor={colors.tint}
        isDark={isDark}
        onToggle={toggleTodo}
        onOpen={openEditComposer}
        onDefer={deferTodo}
        onDelete={deleteTodo}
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

      <View pointerEvents="box-none" style={styles.fab}>
        <NativeTodoFab
          tintColor={colors.tint}
          onPress={() => {
            setEditingItem(null);
            setComposerVisible(true);
          }}
        />
      </View>

      <TodoComposerSheet
        visible={composerVisible}
        initialItem={editingItem}
        tintColor={colors.tint}
        isDark={isDark}
        onDismiss={() => {
          setComposerVisible(false);
          setEditingItem(null);
        }}
        onSubmit={saveTodo}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  fab: {
    bottom: 16,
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
