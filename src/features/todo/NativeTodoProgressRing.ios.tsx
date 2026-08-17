import { Host, ProgressView } from '@expo/ui/swift-ui';
import {
  accessibilityLabel,
  frame,
  progressViewStyle,
  tint,
} from '@expo/ui/swift-ui/modifiers';

import { systemAccent } from '@/theme';

type NativeTodoProgressRingProps = {
  progress: number;
};

export function NativeTodoProgressRing({ progress }: NativeTodoProgressRingProps) {
  const value = Math.max(0, Math.min(1, progress));
  return (
    <Host matchContents>
      <ProgressView
        value={value}
        modifiers={[
          progressViewStyle('circular'),
          tint(systemAccent),
          frame({ width: 24, height: 24 }),
          accessibilityLabel(`할 일 ${Math.round(value * 100)}% 완료`),
        ]}
      />
    </Host>
  );
}
