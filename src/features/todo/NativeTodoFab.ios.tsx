import { Button, Host, Image } from '@expo/ui/swift-ui';
import {
  accessibilityLabel,
  buttonBorderShape,
  buttonStyle,
  controlSize,
  frame,
} from '@expo/ui/swift-ui/modifiers';

type NativeTodoFabProps = {
  onPress: () => void;
};

export function NativeTodoFab({ onPress }: NativeTodoFabProps) {
  return (
    <Host matchContents>
      <Button
        onPress={onPress}
        modifiers={[
          buttonStyle('borderedProminent'),
          buttonBorderShape('circle'),
          controlSize('extraLarge'),
          frame({ width: 58, height: 58 }),
          accessibilityLabel('새 할 일'),
        ]}>
        <Image systemName="plus" size={24} />
      </Button>
    </Host>
  );
}
