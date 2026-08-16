import { Pressable, StyleSheet, Text } from 'react-native';

import { systemAccent } from '@/theme';

type NativeTodoFabProps = {
  onPress: () => void;
};

/** Web/타입 확인용 fallback. 네이티브에서는 .ios/.android 구현이 선택된다. */
export function NativeTodoFab({ onPress }: NativeTodoFabProps) {
  return (
    <Pressable
      accessibilityLabel="새 할 일"
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.button, { backgroundColor: systemAccent }]}>
      <Text style={styles.plus}>+</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderRadius: 29,
    elevation: 5,
    height: 58,
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.16,
    shadowRadius: 10,
    width: 58,
  },
  plus: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '300',
    lineHeight: 38,
  },
});
