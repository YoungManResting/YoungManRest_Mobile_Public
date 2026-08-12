export type TodoItem = {
  id: string;
  title: string;
  detail: string;
  date: Date;
  deadlineDate: Date | null;
  isCompleted: boolean;
};

export type TodoDraft = Omit<TodoItem, 'id' | 'isCompleted'>;

