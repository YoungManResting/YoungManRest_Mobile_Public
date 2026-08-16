import type { TodoItem } from './types';

import { addDays, startOfDay } from './date-utils';

export function createMockTodos(): TodoItem[] {
  const today = startOfDay(new Date());
  const twoWeeksAgo = addDays(today, -14);
  const yesterday = addDays(today, -1);
  const tomorrow = addDays(today, 1);
  const nextWeek = addDays(today, 7);

  return [
    {
      id: 'archive-documents',
      title: '지난달 서류 정리',
      detail: '보관할 서류와 폐기할 서류 구분하기',
      date: twoWeeksAgo,
      deadlineDate: null,
      isCompleted: true,
    },
    {
      id: 'call-family',
      title: '가족에게 안부 전화',
      detail: '',
      date: yesterday,
      deadlineDate: yesterday,
      isCompleted: false,
    },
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
    {
      id: 'prepare-meeting',
      title: '내일 회의 자료 준비',
      detail: '요약 슬라이드와 참고 링크 확인',
      date: tomorrow,
      deadlineDate: tomorrow,
      isCompleted: false,
    },
    {
      id: 'weekend-plan',
      title: '주말 일정 정리',
      detail: '',
      date: nextWeek,
      deadlineDate: null,
      isCompleted: false,
    },
  ];
}
