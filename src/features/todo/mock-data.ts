import type { TodoItem } from './types';

function startOfToday() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

export function createMockTodayTodos(): TodoItem[] {
  const today = startOfToday();

  return [
    {
      id: 'morning-walk',
      title: '아침 산책 20분',
      detail: '가볍게 동네 한 바퀴 걷기',
      date: today,
      deadlineDate: null,
      isCompleted: true,
    },
    {
      id: 'clear-desk',
      title: '책상 위 물건 비우기',
      detail: '',
      date: today,
      deadlineDate: null,
      isCompleted: true,
    },
    {
      id: 'groceries',
      title: '장보기 목록 정리',
      detail: '우유, 계란, 채소 확인',
      date: today,
      deadlineDate: null,
      isCompleted: false,
    },
    {
      id: 'card-statement',
      title: '카드 명세서 확인',
      detail: '',
      date: today,
      deadlineDate: today,
      isCompleted: false,
    },
    {
      id: 'dinner-location',
      title: '저녁 약속 장소 예약',
      detail: '창가 자리 가능한지 확인하기',
      date: today,
      deadlineDate: today,
      isCompleted: false,
    },
    {
      id: 'reading',
      title: '책 30쪽 읽기',
      detail: '',
      date: today,
      deadlineDate: null,
      isCompleted: false,
    },
  ];
}

