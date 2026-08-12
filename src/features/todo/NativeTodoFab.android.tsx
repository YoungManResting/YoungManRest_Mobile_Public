import { FloatingActionButton, Host, Text } from '@expo/ui/jetpack-compose';

type NativeTodoFabProps = {
  tintColor: string;
  onPress: () => void;
};

export function NativeTodoFab({ tintColor, onPress }: NativeTodoFabProps) {
  return (
    <Host matchContents>
      <FloatingActionButton containerColor={tintColor} onClick={onPress}>
        <FloatingActionButton.Icon>
          <Text color="#FFFFFF" style={{ fontSize: 32, fontWeight: '400' }}>
            +
          </Text>
        </FloatingActionButton.Icon>
      </FloatingActionButton>
    </Host>
  );
}
