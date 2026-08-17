import { CircularProgressIndicator, Host } from '@expo/ui/jetpack-compose';
import { size } from '@expo/ui/jetpack-compose/modifiers';

import { systemAccent } from '@/theme';

type NativeTodoProgressRingProps = {
  progress: number;
};

export function NativeTodoProgressRing({ progress }: NativeTodoProgressRingProps) {
  const value = Math.max(0, Math.min(1, progress));
  return (
    <Host matchContents>
      <CircularProgressIndicator
        progress={value}
        color={systemAccent}
        trackColor="rgba(128, 128, 128, 0.22)"
        strokeWidth={3}
        modifiers={[size(24, 24)]}
      />
    </Host>
  );
}
