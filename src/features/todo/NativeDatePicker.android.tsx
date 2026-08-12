import { DatePickerDialog, Host } from '@expo/ui/jetpack-compose';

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
  value,
  tintColor,
  onCancel,
  onConfirm,
}: NativeDatePickerProps) {
  if (!visible) return null;

  return (
    <Host matchContents>
      <DatePickerDialog
        initialDate={value.toISOString()}
        confirmButtonLabel="완료"
        dismissButtonLabel="취소"
        color={tintColor}
        onDateSelected={onConfirm}
        onDismissRequest={onCancel}
      />
    </Host>
  );
}
