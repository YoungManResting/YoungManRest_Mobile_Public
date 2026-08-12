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
import type { TodoDraft, TodoItem } from './types';

type DateTarget = 'date' | 'deadline';

type TodoComposerSheetProps = {
  visible: boolean;
  initialItem: TodoItem | null;
  tintColor: string;
  isDark: boolean;
  onDismiss: () => void;
  onSubmit: (draft: TodoDraft) => void;
};

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function compactDate(date: Date) {
  return new Intl.DateTimeFormat('ko-KR', {
    month: 'numeric',
    day: 'numeric',
    weekday: 'short',
  }).format(date);
}

export function TodoComposerSheet({
  visible,
  initialItem,
  tintColor,
  isDark,
  onDismiss,
  onSubmit,
}: TodoComposerSheetProps) {
  const { width } = useWindowDimensions();
  const titleInputRef = useRef<TextInput>(null);
  const detailInputRef = useRef<TextInput>(null);
  const [title, setTitle] = useState('');
  const [detail, setDetail] = useState('');
  const [date, setDate] = useState(() => startOfDay(new Date()));
  const [deadlineDate, setDeadlineDate] = useState<Date | null>(null);
  const [dateTarget, setDateTarget] = useState<DateTarget | null>(null);

  useEffect(() => {
    if (!visible) return;

    const nextTitle = initialItem?.title ?? '';
    const nextDetail = initialItem?.detail ?? '';
    setTitle(nextTitle);
    setDetail(nextDetail);
    setDate(startOfDay(initialItem?.date ?? new Date()));
    setDeadlineDate(initialItem?.deadlineDate ? startOfDay(initialItem.deadlineDate) : null);
    setDateTarget(null);
  }, [initialItem, visible]);

  const fieldWidth = useMemo(() => Math.max(280, width - 64), [width]);
  const selectedPickerDate = dateTarget === 'deadline' ? (deadlineDate ?? date) : date;
  const textColor = isDark ? '#FFFFFF' : '#000000';
  const placeholderColor = isDark ? '#8E8E93' : '#8E8E93';
  const cardColor = isDark ? '#2C2C2E' : '#F2F2F7';
  const separatorColor = isDark ? 'rgba(84, 84, 88, 0.65)' : 'rgba(60, 60, 67, 0.29)';

  const restoreTitleFocus = useCallback(() => {
    requestAnimationFrame(() => titleInputRef.current?.focus());
  }, []);

  const focusTitleAfterPresentation = useCallback(() => {
    // Modal의 네이티브 컨트롤러 전환이 끝난 뒤 first responder를 지정해야
    // 최초 표시에서도 소프트 키보드가 안정적으로 함께 올라온다.
    setTimeout(() => titleInputRef.current?.focus(), 250);
  }, []);

  const openDatePicker = (target: DateTarget) => {
    titleInputRef.current?.blur();
    detailInputRef.current?.blur();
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
      detail: detail.trim(),
      date,
      deadlineDate,
    });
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
              returnKeyType="next"
              onChangeText={setTitle}
              onSubmitEditing={() => detailInputRef.current?.focus()}
              selectionColor={tintColor}
              style={[styles.titleInput, { color: textColor, width: fieldWidth }]}
            />

            <TextInput
              ref={detailInputRef}
              value={detail}
              placeholder="상세내용"
              placeholderTextColor={placeholderColor}
              multiline
              numberOfLines={3}
              autoCapitalize="none"
              autoCorrect={false}
              selectionColor={tintColor}
              textAlignVertical="top"
              style={[styles.detailInput, { color: textColor, width: fieldWidth }]}
            />

            <View style={styles.dateRow}>
              <NativeComposerDateButton
                label={compactDate(date)}
                isDark={isDark}
                onPress={() => openDatePicker('date')}
              />
              <NativeComposerDateButton
                label={deadlineDate ? `마감 ${compactDate(deadlineDate)}` : '마감일'}
                isDark={isDark}
                onPress={() => openDatePicker('deadline')}
              />
            </View>

            <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: separatorColor }} />

            <View style={styles.confirmRow}>
              <Host
                colorScheme={isDark ? 'dark' : 'light'}
                matchContents
                seedColor={tintColor}>
                <Button
                  label="확인"
                  onPress={handleSubmit}
                  disabled={!title.trim()}
                  style={{ height: 50, paddingHorizontal: 18, borderRadius: 12 }}
                />
              </Host>
            </View>

            <NativeDatePicker
              visible={dateTarget !== null}
              title={dateTarget === 'deadline' ? '마감일' : '날짜'}
              value={selectedPickerDate}
              tintColor={tintColor}
              onCancel={closeDatePicker}
              onConfirm={(selectedDate) => {
                if (dateTarget === 'deadline') {
                  setDeadlineDate(startOfDay(selectedDate));
                } else {
                  setDate(startOfDay(selectedDate));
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
  detailInput: {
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
    justifyContent: 'flex-end',
  },
  keyboardAnchor: {
    alignItems: 'center',
    borderRadius: 32,
    elevation: 1,
    paddingBottom: 16,
    paddingHorizontal: 32,
    paddingTop: 32,
    width: '100%',
    zIndex: 1,
  },
});
