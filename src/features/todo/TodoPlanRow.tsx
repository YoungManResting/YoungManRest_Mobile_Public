import { Pressable, StyleSheet, Text, View } from 'react-native';

import { systemAccent } from '@/theme';

import type { TodoItem } from './types';

export const TODO_CONTENT_INSET = 20;

type TodoPlanRowProps = {
  item: TodoItem;
  textColor: string;
  mutedColor: string;
  isLast: boolean;
  onToggle: (todoId: number) => void;
  onOpen: (item: TodoItem) => void;
  onRequestActions: (item: TodoItem) => void;
};

export function TodoPlanRow({
  item,
  textColor,
  mutedColor,
  isLast,
  onToggle,
  onOpen,
  onRequestActions,
}: TodoPlanRowProps) {
  return (
    <View>
      <View style={styles.row}>
        <Pressable
          accessibilityLabel={`${item.title} ${item.completed ? '완료됨' : '미완료'}`}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.completed }}
          onPress={() => onToggle(item.todoId)}
          style={[styles.check, item.completed && { backgroundColor: systemAccent }]}>
          <Text style={styles.checkMark}>{item.completed ? '✓' : ''}</Text>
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
              { color: item.completed ? mutedColor : textColor },
              item.completed && styles.completed,
            ]}>
            {item.title}
          </Text>
          {item.description ? (
            <Text numberOfLines={1} style={[styles.description, { color: mutedColor }]}>
              {item.description}
            </Text>
          ) : null}
        </Pressable>
      </View>
      {!isLast ? <View style={styles.divider} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    minHeight: 56,
    paddingHorizontal: TODO_CONTENT_INSET,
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
  description: {
    fontSize: 14,
    lineHeight: 20,
    marginTop: 2,
  },
  divider: {
    backgroundColor: 'rgba(142, 142, 147, 0.20)',
    height: StyleSheet.hairlineWidth,
    marginLeft: TODO_CONTENT_INSET + 36,
    marginRight: TODO_CONTENT_INSET,
  },
});
