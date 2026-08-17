/** 달력 날짜·요일 등 서비스 정책에 사용하는 IANA 타임존. 저장 시각은 UTC를 사용한다. */
export const BUSINESS_TIME_ZONE = 'Asia/Seoul';

export function getBusinessTodayKey(value = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: BUSINESS_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(value);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}
