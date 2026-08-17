import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type PropsWithChildren,
} from 'react';

import { useSession } from '@/auth/session';

import { createTodo, getTodos, removeTodo, updateTodo, updateTodoCompletion } from './api';
import type { TodoDraft, TodoItem } from './types';

type TodoStoreValue = {
  items: TodoItem[];
  loading: boolean;
  saveTodo: (todoId: number | null, draft: TodoDraft) => Promise<void>;
  toggleTodo: (todoId: number) => Promise<void>;
  deleteTodo: (todoId: number) => Promise<void>;
  moveTodo: (todoId: number, date: string) => Promise<void>;
};

const TodoStoreContext = createContext<TodoStoreValue | null>(null);

export function TodoProvider({ children }: PropsWithChildren) {
  const { user } = useSession();
  const [items, setItems] = useState<TodoItem[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    if (!user) {
      setItems([]);
      return;
    }
    setLoading(true);
    getTodos()
      .then((todos) => {
        if (active) setItems(todos);
      })
      .catch(() => {
        if (active) setItems([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const saveTodo = useCallback(async (todoId: number | null, draft: TodoDraft) => {
    const saved = todoId ? await updateTodo(todoId, draft) : await createTodo(draft);
    setItems((current) =>
      todoId
        ? current.map((item) => (item.todoId === todoId ? saved : item))
        : [...current, saved]
    );
  }, []);

  const toggleTodo = useCallback(
    async (todoId: number) => {
      const currentItem = items.find((item) => item.todoId === todoId);
      if (!currentItem) return;
      const saved = await updateTodoCompletion(todoId, !currentItem.completed);
      setItems((current) => current.map((item) => (item.todoId === todoId ? saved : item)));
    },
    [items]
  );

  const deleteTodo = useCallback(async (todoId: number) => {
    await removeTodo(todoId);
    setItems((current) => current.filter((item) => item.todoId !== todoId));
  }, []);

  const moveTodo = useCallback(
    async (todoId: number, date: string) => {
      const item = items.find((candidate) => candidate.todoId === todoId);
      if (!item) return;
      const saved = await updateTodo(todoId, {
        title: item.title,
        description: item.description,
        date,
        dueDate: item.dueDate && item.dueDate < date ? null : item.dueDate,
      });
      setItems((current) =>
        current.map((candidate) => (candidate.todoId === todoId ? saved : candidate))
      );
    },
    [items]
  );

  const value = useMemo(
    () => ({ items, loading, saveTodo, toggleTodo, deleteTodo, moveTodo }),
    [deleteTodo, items, loading, moveTodo, saveTodo, toggleTodo]
  );

  return <TodoStoreContext.Provider value={value}>{children}</TodoStoreContext.Provider>;
}

export function useTodoStore() {
  const value = useContext(TodoStoreContext);
  if (!value) throw new Error('useTodoStore must be used inside TodoProvider.');
  return value;
}
