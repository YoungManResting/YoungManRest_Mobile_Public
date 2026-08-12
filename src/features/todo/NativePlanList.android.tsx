import {
  Checkbox,
  CircularProgressIndicator,
  Column,
  HorizontalDivider,
  Host,
  LazyColumn,
  ListItem,
  Row,
  Spacer,
  Text,
} from '@expo/ui/jetpack-compose';
import {
  background,
  combinedClickable,
  fillMaxSize,
  fillMaxWidth,
  padding,
  size,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import { StyleSheet } from 'react-native';

import type { TodoItem } from './types';
import type { NativePlanListProps } from './NativePlanList';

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
  onRequestActions,
}: NativePlanListProps) {
  return (
    <Host
      style={{ flex: 1, backgroundColor }}
      colorScheme={isDark ? 'dark' : 'light'}
      seedColor={tintColor}
      useViewportSizeMeasurement>
      <LazyColumn modifiers={[fillMaxSize(), background(backgroundColor)]}>
        <Column modifiers={[fillMaxWidth(), padding(20, 16, 20, 8)]}>
          <Row verticalAlignment="center" modifiers={[fillMaxWidth()]}>
            <Text color={mutedColor} style={{ fontSize: 17, fontWeight: '700' }}>
              {dateLabel}
            </Text>
            <Spacer modifiers={[weight(1)]} />
            <CircularProgressIndicator
              progress={progress}
              color={tintColor}
              trackColor="rgba(142, 142, 147, 0.24)"
              strokeWidth={4}
              modifiers={[size(28, 28)]}
            />
          </Row>
        </Column>

        {items.map((item, index) => (
          <Column key={item.id} modifiers={[fillMaxWidth()]}>
            <ListItem
              colors={{
                containerColor: backgroundColor,
                contentColor: textColor,
                leadingContentColor: tintColor,
              }}
              modifiers={[
                combinedClickable({
                  onClick: () => onOpen(item),
                  onLongClick: () => onRequestActions(item),
                }),
              ]}>
              <ListItem.LeadingContent>
                <Checkbox
                  value={item.isCompleted}
                  onCheckedChange={(checked) => onToggle(item.id)}
                  colors={{ checkedColor: tintColor, uncheckedColor: '#8E8E93' }}
                />
              </ListItem.LeadingContent>
              <ListItem.HeadlineContent>
                <Text
                  color={item.isCompleted ? mutedColor : textColor}
                  maxLines={1}
                  overflow="ellipsis"
                  style={{
                    fontSize: 17,
                    textDecoration: item.isCompleted ? 'lineThrough' : 'none',
                  }}>
                  {item.title}
                </Text>
              </ListItem.HeadlineContent>
            </ListItem>
            {index < items.length - 1 ? (
              <HorizontalDivider color="rgba(142, 142, 147, 0.20)" thickness={StyleSheet.hairlineWidth} />
            ) : null}
          </Column>
        ))}
      </LazyColumn>
    </Host>
  );
}

