import {
  Button,
  HStack,
  Host,
  Image,
  List,
  ProgressView,
  Section,
  Spacer,
  SwipeActions,
  Text,
} from '@expo/ui/swift-ui';
import {
  background,
  buttonStyle,
  font,
  foregroundStyle,
  frame,
  imageScale,
  listRowBackground,
  listSectionSpacing,
  listStyle,
  progressViewStyle,
  scrollContentBackground,
  strikethrough,
  tint,
} from '@expo/ui/swift-ui/modifiers';

import type { TodoItem } from './types';

export type NativePlanListProps = {
  items: TodoItem[];
  dateLabel: string;
  progress: number;
  backgroundColor: string;
  textColor: string;
  mutedColor: string;
  tintColor: string;
  isDark: boolean;
  onToggle: (id: string) => void;
  onOpen: (item: TodoItem) => void;
  onDefer: (id: string) => void;
  onDelete: (id: string) => void;
  onRequestActions: (item: TodoItem) => void;
};

export function NativePlanList({
  items,
  dateLabel,
  progress,
  backgroundColor,
  textColor,
  mutedColor,
  tintColor,
  isDark,
  onToggle,
  onOpen,
  onDefer,
  onDelete,
}: NativePlanListProps) {
  return (
    <Host
      style={{ flex: 1, backgroundColor }}
      colorScheme={isDark ? 'dark' : 'light'}
      seedColor={tintColor}
      useViewportSizeMeasurement>
      <List
        modifiers={[
          listStyle('plain'),
          listSectionSpacing(16),
          scrollContentBackground('hidden'),
          background(backgroundColor),
        ]}>
        <Section
          header={
            <HStack>
              <Text
                modifiers={[
                  font({ size: 17, weight: 'bold' }),
                  foregroundStyle({ type: 'color', color: mutedColor }),
                ]}>
                {dateLabel}
              </Text>
              <Spacer />
              <ProgressView
                value={progress}
                modifiers={[
                  progressViewStyle('circular'),
                  tint(tintColor),
                  frame({ width: 28, height: 28 }),
                ]}
              />
            </HStack>
          }>
          {items.map((item) => (
            <SwipeActions key={item.id} modifiers={[listRowBackground(backgroundColor)]}>
              <HStack spacing={12} modifiers={[frame({ minHeight: 52 })]}>
                <Image
                  systemName={item.isCompleted ? 'checkmark.circle.fill' : 'circle'}
                  size={24}
                  color={item.isCompleted ? tintColor : '#8E8E93'}
                  onPress={() => onToggle(item.id)}
                />
                <Button onPress={() => onOpen(item)} modifiers={[buttonStyle('plain')]}>
                  <Text
                    modifiers={[
                      frame({ maxWidth: Infinity, alignment: 'leading' }),
                      font({ textStyle: 'body' }),
                      foregroundStyle({
                        type: 'color',
                        color: item.isCompleted ? mutedColor : textColor,
                      }),
                      strikethrough({
                        isActive: item.isCompleted,
                        pattern: 'solid',
                        color: mutedColor,
                      }),
                    ]}>
                    {item.title}
                  </Text>
                </Button>
              </HStack>

              <SwipeActions.Actions edge="leading" allowsFullSwipe>
                <Button
                  label="내일로"
                  systemImage="arrow.uturn.forward"
                  onPress={() => onDefer(item.id)}
                  modifiers={[tint('#FF9500')]}
                />
              </SwipeActions.Actions>
              <SwipeActions.Actions edge="trailing" allowsFullSwipe>
                <Button
                  label="삭제"
                  systemImage="trash"
                  role="destructive"
                  onPress={() => onDelete(item.id)}
                />
              </SwipeActions.Actions>
            </SwipeActions>
          ))}
        </Section>
      </List>
    </Host>
  );
}

