import CalendarIcon from '@expo/material-symbols/calendar_month.xml';
import {
  FilledTonalButton,
  Host,
  Icon,
  Spacer,
  Text,
} from '@expo/ui/jetpack-compose';
import { width } from '@expo/ui/jetpack-compose/modifiers';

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
  const contentColor = isDark ? '#FFFFFF' : '#1C1C1E';

  return (
    <Host matchContents>
      <FilledTonalButton
        onClick={onPress}
        colors={{
          containerColor: isDark ? '#49494D' : '#E4E4E7',
          contentColor,
        }}
        contentPadding={{ start: 16, top: 12, end: 16, bottom: 12 }}>
        <Icon source={CalendarIcon} size={18} tint={contentColor} contentDescription={label} />
        <Spacer modifiers={[width(8)]} />
        <Text color={contentColor} style={{ fontSize: 14 }}>
          {label}
        </Text>
      </FilledTonalButton>
    </Host>
  );
}
