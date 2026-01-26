/**
 * 全員が空いている時間帯を計算するユーティリティ
 */

import { Availability } from '@/types';

// マッチングスロット型
export interface MatchingSlot {
  startAt: Date;
  endAt: Date;
  duration: number; // 分
  participantCount: number;
  date: string; // YYYY-MM-DD形式
}

/**
 * 全参加者が空いている時間帯を計算
 * @param availabilities 全参加者の空き時間
 * @param userIds 参加者IDリスト
 * @param requiredDuration 必要な時間（分）
 * @returns マッチングする時間帯リスト
 */
export function findMatchingSlots(
  availabilities: Availability[],
  userIds: string[],
  requiredDuration: number
): MatchingSlot[] {
  if (userIds.length === 0) return [];

  // ユーザーごとに空き時間をグループ化
  const availabilityByUser = new Map<string, Availability[]>();
  for (const userId of userIds) {
    availabilityByUser.set(
      userId,
      availabilities.filter(av => av.userId === userId)
    );
  }

  // 全ユーザーが空き時間を登録しているかチェック
  const usersWithAvailability = userIds.filter(
    userId => (availabilityByUser.get(userId)?.length || 0) > 0
  );
  
  if (usersWithAvailability.length < 2) {
    // 2人未満では重複計算不要
    return [];
  }

  // 時間軸を5分刻みのタイムスロットに変換
  const timeSlots = new Map<number, Set<string>>(); // timestamp -> Set of userIds

  for (const [userId, userAvailabilities] of availabilityByUser) {
    for (const av of userAvailabilities) {
      const startTime = Math.floor(av.startAt.getTime() / (5 * 60 * 1000)) * (5 * 60 * 1000);
      const endTime = av.endAt.getTime();

      for (let time = startTime; time < endTime; time += 5 * 60 * 1000) {
        if (!timeSlots.has(time)) {
          timeSlots.set(time, new Set());
        }
        timeSlots.get(time)!.add(userId);
      }
    }
  }

  // 全員が空いているスロットを抽出
  const allAvailableSlots: number[] = [];
  const totalUsers = usersWithAvailability.length;

  for (const [time, users] of timeSlots) {
    if (users.size === totalUsers) {
      allAvailableSlots.push(time);
    }
  }

  // ソート
  allAvailableSlots.sort((a, b) => a - b);

  // 連続するスロットをマージして、requiredDuration以上のものを抽出
  const matchingSlots: MatchingSlot[] = [];
  let slotStart: number | null = null;
  let slotEnd: number | null = null;

  for (let i = 0; i < allAvailableSlots.length; i++) {
    const currentTime = allAvailableSlots[i];
    const nextTime = allAvailableSlots[i + 1];

    if (slotStart === null) {
      slotStart = currentTime;
    }
    slotEnd = currentTime + 5 * 60 * 1000; // 5分後

    // 次のスロットが連続していない、または最後のスロット
    if (nextTime === undefined || nextTime - currentTime > 5 * 60 * 1000) {
      const durationMs = slotEnd - slotStart;
      const durationMinutes = durationMs / (60 * 1000);

      if (durationMinutes >= requiredDuration) {
        const startDate = new Date(slotStart);
        matchingSlots.push({
          startAt: startDate,
          endAt: new Date(slotEnd),
          duration: durationMinutes,
          participantCount: totalUsers,
          date: startDate.toISOString().split('T')[0],
        });
      }

      slotStart = null;
      slotEnd = null;
    }
  }

  // 日付・時間順にソート
  matchingSlots.sort((a, b) => a.startAt.getTime() - b.startAt.getTime());

  return matchingSlots;
}

/**
 * 時間をフォーマット（例: "10:00"）
 */
export function formatTime(date: Date): string {
  return date.toLocaleTimeString('ja-JP', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/**
 * 日付をフォーマット（例: "1月27日（月）"）
 */
export function formatDate(date: Date): string {
  const weekdays = ['日', '月', '火', '水', '木', '金', '土'];
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const weekday = weekdays[date.getDay()];
  return `${month}月${day}日（${weekday}）`;
}

/**
 * duration（分）をフォーマット（例: "1時間30分"）
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes}分`;
  }
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (mins === 0) {
    return `${hours}時間`;
  }
  return `${hours}時間${mins}分`;
}
