// ユーザー型
export interface User {
  id: string;
  displayName: string;
  color: string;
}

// 空き日程型
export interface Availability {
  id: string;
  userId: string;
  startAt: Date;
  endAt: Date;
  createdBy: string;
  source: 'manual' | 'nl' | 'google';
}

// 週の日付情報
export interface WeekDay {
  date: Date;
  dayOfWeek: string;
  isToday: boolean;
}
