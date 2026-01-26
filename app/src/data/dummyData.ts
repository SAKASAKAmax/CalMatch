import { User, Availability } from '@/types';

// ダミーユーザー
export const dummyUsers: User[] = [
  { id: 'user1', displayName: '田中太郎', color: '#3B82F6' }, // blue
  { id: 'user2', displayName: '鈴木花子', color: '#10B981' }, // green
  { id: 'user3', displayName: '佐藤次郎', color: '#F59E0B' }, // amber
  { id: 'user4', displayName: '山田美咲', color: '#EF4444' }, // red
];

// 今週の月曜日を取得
function getMonday(d: Date): Date {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  date.setDate(diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

const monday = getMonday(new Date());

// 日付ヘルパー関数
function createDateTime(dayOffset: number, hour: number, minute: number = 0): Date {
  const date = new Date(monday);
  date.setDate(date.getDate() + dayOffset);
  date.setHours(hour, minute, 0, 0);
  return date;
}

// ダミー空き日程
export const dummyAvailabilities: Availability[] = [
  // 田中太郎の空き時間
  {
    id: 'av1',
    userId: 'user1',
    startAt: createDateTime(0, 10), // 月曜 10:00
    endAt: createDateTime(0, 12),   // 月曜 12:00
    createdBy: 'user1',
    source: 'manual',
  },
  {
    id: 'av2',
    userId: 'user1',
    startAt: createDateTime(1, 14), // 火曜 14:00
    endAt: createDateTime(1, 17),   // 火曜 17:00
    createdBy: 'user1',
    source: 'manual',
  },
  {
    id: 'av3',
    userId: 'user1',
    startAt: createDateTime(3, 10), // 木曜 10:00
    endAt: createDateTime(3, 13),   // 木曜 13:00
    createdBy: 'user1',
    source: 'manual',
  },

  // 鈴木花子の空き時間
  {
    id: 'av4',
    userId: 'user2',
    startAt: createDateTime(0, 11), // 月曜 11:00
    endAt: createDateTime(0, 14),   // 月曜 14:00
    createdBy: 'user2',
    source: 'manual',
  },
  {
    id: 'av5',
    userId: 'user2',
    startAt: createDateTime(2, 9),  // 水曜 9:00
    endAt: createDateTime(2, 12),   // 水曜 12:00
    createdBy: 'user2',
    source: 'manual',
  },
  {
    id: 'av6',
    userId: 'user2',
    startAt: createDateTime(3, 11), // 木曜 11:00
    endAt: createDateTime(3, 15),   // 木曜 15:00
    createdBy: 'user2',
    source: 'manual',
  },

  // 佐藤次郎の空き時間
  {
    id: 'av7',
    userId: 'user3',
    startAt: createDateTime(0, 10), // 月曜 10:00
    endAt: createDateTime(0, 13),   // 月曜 13:00
    createdBy: 'user3',
    source: 'manual',
  },
  {
    id: 'av8',
    userId: 'user3',
    startAt: createDateTime(1, 15), // 火曜 15:00
    endAt: createDateTime(1, 18),   // 火曜 18:00
    createdBy: 'user3',
    source: 'manual',
  },
  {
    id: 'av9',
    userId: 'user3',
    startAt: createDateTime(3, 10), // 木曜 10:00
    endAt: createDateTime(3, 14),   // 木曜 14:00
    createdBy: 'user3',
    source: 'manual',
  },

  // 山田美咲の空き時間
  {
    id: 'av10',
    userId: 'user4',
    startAt: createDateTime(1, 14), // 火曜 14:00
    endAt: createDateTime(1, 16),   // 火曜 16:00
    createdBy: 'user4',
    source: 'manual',
  },
  {
    id: 'av11',
    userId: 'user4',
    startAt: createDateTime(2, 10), // 水曜 10:00
    endAt: createDateTime(2, 13),   // 水曜 13:00
    createdBy: 'user4',
    source: 'manual',
  },
  {
    id: 'av12',
    userId: 'user4',
    startAt: createDateTime(3, 11), // 木曜 11:00
    endAt: createDateTime(3, 13),   // 木曜 13:00
    createdBy: 'user4',
    source: 'manual',
  },
];
