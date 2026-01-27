/**
 * CalMatch 型定義
 * 
 * Phase 2: 手動登録MVP - 完了
 * Phase 3: 調整リンク・ゲスト参加 - 実装中
 * 
 * TODO Phase 4: 自然言語登録
 * - Availability.originalTextの追加（元のテキスト保存用）
 */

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
  scheduleId?: string; // Phase 3: どの調整に属するか
}

// 週の日付情報
export interface WeekDay {
  date: Date;
  dayOfWeek: string;
  isToday: boolean;
}

// Phase 3: 調整（イベント）型
export type ScheduleStatus = 'open' | 'confirmed' | 'cancelled';

export interface ConfirmedSlot {
  startAt: Date;
  endAt: Date;
}

export interface Schedule {
  id: string;
  title: string;
  description?: string;
  ownerId: string;
  ownerName: string;
  ownerEmail?: string; // ログインユーザーのメールアドレス（フィルタ用）
  duration?: number; // 日程調整の長さ（分単位）
  maxParticipants?: number;
  deadline?: Date;
  createdAt: Date;
  status?: ScheduleStatus; // 'open' | 'confirmed' | 'cancelled'
  confirmedSlot?: ConfirmedSlot; // 確定した日時
}

// Phase 3: ゲストユーザー型（ログインなしで参加する人）
export interface GuestUser {
  id: string;
  displayName: string;
  color: string;
  scheduleId: string;
  email?: string; // ログインユーザーの場合はメールアドレスを保存
}

// Phase 5: Googleカレンダー型
export interface GoogleCalendar {
  id: string;
  summary: string;
  description?: string;
  backgroundColor: string;
  foregroundColor: string;
  primary: boolean;
  selected: boolean;
  accessRole: 'owner' | 'writer' | 'reader' | 'freeBusyReader';
}

// Phase 5: Googleカレンダーイベント型
export interface GoogleCalendarEvent {
  id: string;
  calendarId: string;
  summary: string;
  start: string;
  end: string;
  isAllDay: boolean;
  htmlLink?: string;
}
