import { Button, Host } from '@expo/ui/swift-ui';
import {
  accessibilityLabel,
  background,
  buttonStyle,
  foregroundStyle,
  padding,
  shapes,
} from '@expo/ui/swift-ui/modifiers';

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
    <Host matchContents>
      <Button
        label={label}
        systemImage="calendar"
        onPress={onPress}
        modifiers={[
          buttonStyle('plain'),
          foregroundStyle(isDark ? '#FFFFFF' : '#000000'),
          padding({ top: 12, leading: 16, bottom: 12, trailing: 16 }),
          background(
            isDark ? 'rgba(118, 118, 128, 0.36)' : 'rgba(118, 118, 128, 0.16)',
            shapes.capsule()
          ),
          accessibilityLabel(label),
        ]}
      />
    </Host>
  );
}
