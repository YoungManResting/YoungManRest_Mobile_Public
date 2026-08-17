import { StyleSheet, View } from 'react-native';

import { systemAccent } from '@/theme';

type NativeTodoProgressRingProps = {
  progress: number;
};

/** Web fallback. iOS와 Android에서는 각 플랫폼의 determinate 네이티브 구현을 사용한다. */
export function NativeTodoProgressRing({ progress }: NativeTodoProgressRingProps) {
  return (
    <View
      accessibilityLabel={`할 일 ${Math.round(progress * 100)}% 완료`}
      style={[styles.ring, { opacity: 0.25 + Math.max(0, Math.min(1, progress)) * 0.75 }]}
    />
  );
}

const styles = StyleSheet.create({
  ring: {
    borderColor: systemAccent,
    borderRadius: 12,
    borderWidth: 3,
    height: 24,
    width: 24,
  },
});
