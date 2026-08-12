import { Button, Host, Image } from '@expo/ui/swift-ui';
import {
  accessibilityLabel,
  buttonBorderShape,
  buttonStyle,
  controlSize,
  frame,
  tint,
} from '@expo/ui/swift-ui/modifiers';

type NativeTodoFabProps = {
  tintColor: string;
  onPress: () => void;
};

export function NativeTodoFab({ tintColor, onPress }: NativeTodoFabProps) {
  return (
    <Host matchContents>
      <Button
        onPress={onPress}
        modifiers={[
          buttonStyle('borderedProminent'),
          buttonBorderShape('circle'),
          controlSize('extraLarge'),
          tint(tintColor),
          frame({ width: 58, height: 58 }),
          accessibilityLabel('새 할 일'),
        ]}>
        <Image systemName="plus" size={24} color="#FFFFFF" />
      </Button>
    </Host>
  );
}
