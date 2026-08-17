type NativeDatePickerProps = {
  visible: boolean;
  title: string;
  value: Date;
  minimumDate?: Date;
  onCancel: () => void;
  onConfirm: (date: Date) => void;
};

/** Web/타입 확인용 fallback. 네이티브에서는 .ios/.android 구현이 선택된다. */
export function NativeDatePicker(_props: NativeDatePickerProps) {
  return null;
}
