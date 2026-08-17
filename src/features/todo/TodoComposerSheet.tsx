import { Button, Host } from '@expo/ui';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Keyboard,
  Modal,
  Pressable,
  StyleSheet,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { KeyboardStickyView } from 'react-native-keyboard-controller';

import { NativeComposerDateButton } from './NativeComposerDateButton';
import { NativeDatePicker } from './NativeDatePicker';
import { getBusinessTodayKey, keyFromPickerDate, pickerDateFromKey } from './date-utils';
import type { TodoDraft, TodoItem } from './types';

type DateTarget = 'date' | 'deadline';

const CONTENT_INSET = 20;

type TodoComposerSheetProps = {
  visible: boolean;
  initialItem: TodoItem | null;
  isDark: boolean;
  onDismiss: () => void;
  onSubmit: (draft: TodoDraft) => void;
  onDelete: (todoId: number) => void;
};

function compactDate(dateKey: string) {
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
  }).format(pickerDateFromKey(dateKey));
}

export function TodoComposerSheet({
  visible,
  initialItem,
  isDark,
  onDismiss,
  onSubmit,
  onDelete,
}: TodoComposerSheetProps) {
  const { width } = useWindowDimensions();
  const titleInputRef = useRef<TextInput>(null);
  const descriptionInputRef = useRef<TextInput>(null);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(getBusinessTodayKey);
  const [dueDate, setDueDate] = useState<string | null>(null);
  const [dateTarget, setDateTarget] = useState<DateTarget | null>(null);

  useEffect(() => {
    if (!visible) return;

    setTitle(initialItem?.title ?? '');
    setDescription(initialItem?.description ?? '');
    setDate(initialItem?.date ?? getBusinessTodayKey());
    setDueDate(initialItem?.dueDate ?? null);
    setDateTarget(null);
  }, [initialItem, visible]);

  const fieldWidth = useMemo(() => Math.max(280, width - CONTENT_INSET * 2), [width]);
  const selectedPickerDate = pickerDateFromKey(
    dateTarget === 'deadline' ? (dueDate ?? date) : date
  );
  const textColor = isDark ? '#FFFFFF' : '#000000';
  const placeholderColor = '#8E8E93';
  const cardColor = isDark ? '#2C2C2E' : '#F2F2F7';
  const separatorColor = isDark ? 'rgba(84, 84, 88, 0.65)' : 'rgba(60, 60, 67, 0.29)';

  const restoreTitleFocus = useCallback(() => {
    requestAnimationFrame(() => titleInputRef.current?.focus());
  }, []);

  const focusTitleAfterPresentation = useCallback(() => {
    setTimeout(() => titleInputRef.current?.focus(), 250);
  }, []);

  const openDatePicker = (target: DateTarget) => {
    titleInputRef.current?.blur();
    descriptionInputRef.current?.blur();
    Keyboard.dismiss();
    setDateTarget(target);
  };

  const closeDatePicker = () => {
    setDateTarget(null);
    restoreTitleFocus();
  };

  const handleDismiss = () => {
    Keyboard.dismiss();
    onDismiss();
  };

  const handleSubmit = () => {
    const normalizedTitle = title.trim();
    if (!normalizedTitle) return;

    onSubmit({
      title: normalizedTitle,
      description: description.trim(),
      date,
      dueDate,
    });
    handleDismiss();
  };

  const handleDelete = () => {
    if (!initialItem) return;
    onDelete(initialItem.todoId);
    handleDismiss();
  };

  return (
    <Modal
      animationType="fade"
      hardwareAccelerated
      navigationBarTranslucent
      onRequestClose={handleDismiss}
      onShow={focusTitleAfterPresentation}
      presentationStyle="overFullScreen"
      statusBarTranslucent
      transparent
      visible={visible}>
      <View style={styles.overlay} testID="todo-composer-sheet">
        <Pressable
          accessibilityLabel="입력 화면 닫기"
          accessibilityRole="button"
          onPress={handleDismiss}
          style={styles.dimmingView}
        />

        <KeyboardStickyView
          offset={{ closed: -8, opened: -8 }}
          style={[styles.keyboardAnchor, { backgroundColor: cardColor }]}>
          <View style={{ width: fieldWidth, gap: 8 }}>
            <TextInput
              ref={titleInputRef}
              value={title}
              placeholder="플랜 제목"
              placeholderTextColor={placeholderColor}
              autoFocus
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={120}
              returnKeyType="next"
              onChangeText={setTitle}
              onSubmitEditing={() => descriptionInputRef.current?.focus()}
              style={[styles.titleInput, { color: textColor, width: fieldWidth }]}
            />

            <TextInput
              ref={descriptionInputRef}
              value={description}
              placeholder="상세내용"
              placeholderTextColor={placeholderColor}
              multiline
              numberOfLines={3}
              autoCapitalize="none"
              autoCorrect={false}
              maxLength={1000}
              onChangeText={setDescription}
              textAlignVertical="top"
              style={[styles.descriptionInput, { color: textColor, width: fieldWidth }]}
            />

            <View style={styles.dateRow}>
              <NativeComposerDateButton
                label={compactDate(date)}
                isDark={isDark}
                onPress={() => openDatePicker('date')}
              />
              <NativeComposerDateButton
                label={dueDate ? `마감 ${compactDate(dueDate)}` : '마감일'}
                isDark={isDark}
                onPress={() => openDatePicker('deadline')}
              />
            </View>

            <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: separatorColor }} />

            <View style={styles.confirmRow}>
              <Host colorScheme={isDark ? 'dark' : 'light'} matchContents>
                {initialItem ? (
                  <Button
                    label="삭제"
                    variant="text"
                    onPress={handleDelete}
                    style={styles.actionButton}
                  />
                ) : (
                  <View />
                )}
              </Host>
              <Host colorScheme={isDark ? 'dark' : 'light'} matchContents>
                <Button
                  label="확인"
                  onPress={handleSubmit}
                  disabled={!title.trim()}
                  style={styles.actionButton}
                />
              </Host>
            </View>

            <NativeDatePicker
              visible={dateTarget !== null}
              title={dateTarget === 'deadline' ? '마감일' : '날짜'}
              value={selectedPickerDate}
              minimumDate={dateTarget === 'deadline' ? pickerDateFromKey(date) : undefined}
              onCancel={closeDatePicker}
              onConfirm={(selectedDate) => {
                const selectedKey = keyFromPickerDate(selectedDate);
                if (dateTarget === 'deadline') {
                  setDueDate(selectedKey);
                } else {
                  setDate(selectedKey);
                  if (dueDate && dueDate < selectedKey) setDueDate(null);
                }
                closeDatePicker();
              }}
            />
          </View>
        </KeyboardStickyView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  dimmingView: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(0, 0, 0, 0.18)',
  },
  titleInput: {
    fontSize: 20,
    fontWeight: '600',
    height: 32,
    padding: 0,
  },
  descriptionInput: {
    fontSize: 16,
    height: 72,
    padding: 0,
  },
  dateRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  confirmRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    borderRadius: 12,
    height: 50,
    paddingHorizontal: 18,
  },
  keyboardAnchor: {
    alignItems: 'center',
    borderRadius: 32,
    elevation: 1,
    paddingBottom: 16,
    paddingHorizontal: CONTENT_INSET,
    paddingTop: 32,
    width: '100%',
    zIndex: 1,
  },
});
