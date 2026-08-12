import { useEffect, useState } from 'react';
import {
  BottomSheet,
  Button,
  DatePicker,
  Group,
  Host,
  HStack,
  Spacer,
  VStack,
} from '@expo/ui/swift-ui';
import {
  buttonStyle,
  datePickerStyle,
  frame,
  padding,
  presentationDetents,
  presentationDragIndicator,
  tint,
} from '@expo/ui/swift-ui/modifiers';

type NativeDatePickerProps = {
  visible: boolean;
  title: string;
  value: Date;
  tintColor: string;
  onCancel: () => void;
  onConfirm: (date: Date) => void;
};

export function NativeDatePicker({
  visible,
  title,
  value,
  tintColor,
  onCancel,
  onConfirm,
}: NativeDatePickerProps) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    if (visible) setDraft(value);
  }, [value, visible]);

  return (
    <Host matchContents>
      <BottomSheet
        isPresented={visible}
        onIsPresentedChange={(presented) => {
          if (!presented) onCancel();
        }}>
        <Group
          modifiers={[
            presentationDetents(['large']),
            presentationDragIndicator('visible'),
            padding({ top: 16, leading: 16, bottom: 16, trailing: 16 }),
            frame({ maxWidth: Infinity, maxHeight: Infinity, alignment: 'top' }),
          ]}>
          <VStack spacing={16}>
            <HStack>
              <Button label="취소" onPress={onCancel} modifiers={[buttonStyle('plain')]} />
              <Spacer />
              <Button
                label="완료"
                onPress={() => onConfirm(draft)}
                modifiers={[buttonStyle('borderedProminent'), tint(tintColor)]}
              />
            </HStack>
            <DatePicker
              title={title}
              selection={draft}
              displayedComponents={['date']}
              onDateChange={setDraft}
              modifiers={[datePickerStyle('graphical'), tint(tintColor)]}
            />
          </VStack>
        </Group>
      </BottomSheet>
    </Host>
  );
}
