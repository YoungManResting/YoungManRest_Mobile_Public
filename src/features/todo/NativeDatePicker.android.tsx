import { DatePickerDialog, Host } from '@expo/ui/jetpack-compose';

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
  value,
  minimumDate,
  onCancel,
  onConfirm,
}: NativeDatePickerProps) {
  if (!visible) return null;

  return (
    <Host matchContents>
      <DatePickerDialog
        initialDate={value.toISOString()}
        selectableDates={minimumDate ? { start: minimumDate } : undefined}
        confirmButtonLabel="완료"
        dismissButtonLabel="취소"
        onDateSelected={onConfirm}
        onDismissRequest={onCancel}
      />
    </Host>
  );
}
