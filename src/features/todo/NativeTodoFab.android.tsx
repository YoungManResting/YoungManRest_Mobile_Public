import { FloatingActionButton, Host, Text } from '@expo/ui/jetpack-compose';

type NativeTodoFabProps = {
  onPress: () => void;
};

export function NativeTodoFab({ onPress }: NativeTodoFabProps) {
  return (
    <Host matchContents>
      <FloatingActionButton onClick={onPress}>
        <FloatingActionButton.Icon>
          <Text style={{ fontSize: 32, fontWeight: '400' }}>
            +
          </Text>
        </FloatingActionButton.Icon>
      </FloatingActionButton>
    </Host>
  );
}
