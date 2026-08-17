import { useEffect, useState } from 'react';
import {
  BottomSheet,
  Button,
  DatePicker,
  Group,
  Host,
  HStack,
  Image,
  Spacer,
  VStack,
} from '@expo/ui/swift-ui';
import {
  accessibilityLabel,
  buttonStyle,
  datePickerStyle,
  environment,
  frame,
  padding,
  presentationDetents,
  presentationDragIndicator,
} from '@expo/ui/swift-ui/modifiers';

type NativeDatePickerProps = {
  visible: boolean;
  title: string;
  value: Date;
  minimumDate?: Date;
  onCancel: () => void;
  onConfirm: (date: Date) => void;
};

export function NativeDatePicker({
  visible,
  title,
  value,
  minimumDate,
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
              <Button
                onPress={onCancel}
                modifiers={[
                  buttonStyle('plain'),
                  frame({ width: 44, height: 44 }),
                  accessibilityLabel('닫기'),
                ]}>
                <Image systemName="xmark" size={17} />
              </Button>
              <Spacer />
              <Button
                onPress={() => onConfirm(draft)}
                modifiers={[
                  buttonStyle('plain'),
                  frame({ width: 44, height: 44 }),
                  accessibilityLabel('완료'),
                ]}>
                <Image systemName="checkmark" size={17} />
              </Button>
            </HStack>
            <DatePicker
              title={title}
              selection={draft}
              range={minimumDate ? { start: minimumDate } : undefined}
              displayedComponents={['date']}
              onDateChange={setDraft}
              modifiers={[datePickerStyle('graphical'), environment('locale', 'ko_KR')]}
            />
          </VStack>
        </Group>
      </BottomSheet>
    </Host>
  );
}
