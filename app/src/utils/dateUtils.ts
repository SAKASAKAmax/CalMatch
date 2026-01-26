import { WeekDay } from '@/types';

const DAYS_OF_WEEK = ['日', '月', '火', '水', '木', '金', '土'];

/**
 * 指定した日付の週の月曜日を取得
 */
export function getMonday(date: Date): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = d.getDate() - day + (day === 0 ? -6 : 1);
  d.setDate(diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

/**
 * 週の日付情報を生成（開始日から7日間）
 */
export function getWeekDays(baseDate: Date): WeekDay[] {
  const startDate = new Date(baseDate);
  startDate.setHours(0, 0, 0, 0);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + i);
    
    return {
      date,
      dayOfWeek: DAYS_OF_WEEK[date.getDay()],
      isToday: date.getTime() === today.getTime(),
    };
  });
}

/**
 * 時間を表示用にフォーマット
 */
export function formatTime(hour: number): string {
  return `${hour.toString().padStart(2, '0')}:00`;
}

/**
 * 日付を表示用にフォーマット
 */
export function formatDate(date: Date): string {
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

/**
 * 時間帯の配列を生成（0時〜24時）
 */
export function getHours(): number[] {
  return Array.from({ length: 24 }, (_, i) => i);
}

/**
 * 日付が同じ日かどうかを判定
 */
export function isSameDay(date1: Date, date2: Date): boolean {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
}
