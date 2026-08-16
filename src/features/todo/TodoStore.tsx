import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { createMockTodos } from './mock-data';
import { startOfDay } from './date-utils';
import type { TodoDraft, TodoItem } from './types';

type TodoStoreValue = {
  items: TodoItem[];
  saveTodo: (id: string | null, draft: TodoDraft) => void;
  toggleTodo: (id: string) => void;
  deleteTodo: (id: string) => void;
  moveTodo: (id: string, date: Date) => void;
};

const TodoStoreContext = createContext<TodoStoreValue | null>(null);

function createId() {
  return `mock-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function TodoProvider({ children }: PropsWithChildren) {
  const [items, setItems] = useState(createMockTodos);

  const saveTodo = useCallback((id: string | null, draft: TodoDraft) => {
    const normalizedDraft = {
      ...draft,
      date: startOfDay(draft.date),
      deadlineDate: draft.deadlineDate ? startOfDay(draft.deadlineDate) : null,
    };

    setItems((current) => {
      if (id) {
        return current.map((item) => (item.id === id ? { ...item, ...normalizedDraft } : item));
      }

      return [...current, { ...normalizedDraft, id: createId(), isCompleted: false }];
    });
  }, []);

  const toggleTodo = useCallback((id: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, isCompleted: !item.isCompleted } : item
      )
    );
  }, []);

  const deleteTodo = useCallback((id: string) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const moveTodo = useCallback((id: string, date: Date) => {
    const normalizedDate = startOfDay(date);
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, date: normalizedDate } : item))
    );
  }, []);

  const value = useMemo(
    () => ({ items, saveTodo, toggleTodo, deleteTodo, moveTodo }),
    [deleteTodo, items, moveTodo, saveTodo, toggleTodo]
  );

  return <TodoStoreContext.Provider value={value}>{children}</TodoStoreContext.Provider>;
}

export function useTodoStore() {
  const value = useContext(TodoStoreContext);
  if (!value) throw new Error('useTodoStore must be used inside TodoProvider.');
  return value;
}
