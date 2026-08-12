import { Pressable, StyleSheet, Text } from 'react-native';

type NativeComposerDateButtonProps = {
  label: string;
  isDark: boolean;
  onPress: () => void;
};

export function NativeComposerDateButton({
  label,
  isDark,
  onPress,
}: NativeComposerDateButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[styles.button, { backgroundColor: isDark ? '#49494D' : '#E4E4E7' }]}>
      <Text style={{ color: isDark ? '#FFFFFF' : '#1C1C1E' }}>▣ {label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
});
