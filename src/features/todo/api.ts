import { authenticatedFetch } from '@/auth/api';

import type { TodoDraft, TodoItem } from './types';

type TodoListResponse = {
  todos: TodoItem[];
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await authenticatedFetch(path, init);
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? '할 일 요청을 처리하지 못했습니다.');
  }
  const text = await response.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export async function getTodos() {
  return (await request<TodoListResponse>('/api/todos')).todos;
}

export function createTodo(draft: TodoDraft) {
  return request<TodoItem>('/api/todos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(draft),
  });
}

export function updateTodo(todoId: number, draft: TodoDraft) {
  return request<TodoItem>(`/api/todos/${todoId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(draft),
  });
}

export function updateTodoCompletion(todoId: number, completed: boolean) {
  return request<TodoItem>(`/api/todos/${todoId}/completion`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed }),
  });
}

export function removeTodo(todoId: number) {
  return request<void>(`/api/todos/${todoId}`, { method: 'DELETE' });
}
