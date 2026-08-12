import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import type { TodoItem } from './types';

export type NativePlanListProps = {
  items: TodoItem[];
  dateLabel: string;
  progress: number;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  tintColor: string;
  isDark: boolean;
  onToggle: (id: string) => void;
  onOpen: (item: TodoItem) => void;
  onDefer: (id: string) => void;
  onDelete: (id: string) => void;
  onRequestActions: (item: TodoItem) => void;
};

/** Web/타입 확인용 fallback. 네이티브에서는 .ios/.android 구현이 선택된다. */
export function NativePlanList({
  items,
  dateLabel,
  backgroundColor,
  textColor,
  mutedColor,
  tintColor,
  onToggle,
  onOpen,
}: NativePlanListProps) {
  return (
    <FlatList
      data={items}
      keyExtractor={(item) => item.id}
      style={{ backgroundColor }}
      ListHeaderComponent={<Text style={[styles.header, { color: mutedColor }]}>{dateLabel}</Text>}
      renderItem={({ item }) => (
        <View style={styles.row}>
          <Pressable
            onPress={() => onToggle(item.id)}
            style={[styles.check, item.isCompleted && { backgroundColor: tintColor }]}>
            <Text style={styles.checkText}>{item.isCompleted ? '✓' : ''}</Text>
          </Pressable>
          <Pressable onPress={() => onOpen(item)} style={styles.titleButton}>
            <Text
              numberOfLines={1}
              style={[
                styles.title,
                { color: item.isCompleted ? mutedColor : textColor },
                item.isCompleted && styles.completed,
              ]}>
              {item.title}
            </Text>
          </Pressable>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  header: {
    fontSize: 17,
    fontWeight: '700',
    padding: 20,
  },
  row: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
    minHeight: 58,
    paddingHorizontal: 20,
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
  checkText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  titleButton: {
    flex: 1,
  },
  title: {
    fontSize: 17,
  },
  completed: {
    textDecorationLine: 'line-through',
  },
});

