'use client';

import { User, Availability, WeekDay } from '@/types';
import { isSameDay } from '@/utils/dateUtils';
import AvailabilityBlock from './AvailabilityBlock';

interface WeekGridProps {
  weekDays: WeekDay[];
  users: User[];
  availabilities: Availability[];
  hourHeight: number;
}

export default function WeekGrid({
  weekDays,
  users,
  availabilities,
  hourHeight,
}: WeekGridProps) {
  // 特定の日・時間帯での重なり人数を計算
  const getOverlapCount = (day: Date, hour: number): number => {
    return availabilities.filter((av) => {
      if (!isSameDay(av.startAt, day)) return false;
      const startHour = av.startAt.getHours();
      const endHour = av.endAt.getHours();
      return hour >= startHour && hour < endHour;
    }).length;
  };

  // 特定の日の空き日程を取得
  const getAvailabilitiesForDay = (day: Date): Availability[] => {
    return availabilities.filter((av) => isSameDay(av.startAt, day));
  };

  // ユーザーIDから色を取得
  const getUserColor = (userId: string): string => {
    const user = users.find((u) => u.id === userId);
    return user?.color ?? '#6B7280';
  };

  // 時間の配列（0〜23時）
  const hours = Array.from({ length: 24 }, (_, i) => i);

  return (
    <div className="grid grid-cols-7 flex-1 overflow-hidden">
      {weekDays.map((day) => {
        const dayAvailabilities = getAvailabilitiesForDay(day.date);

        return (
          <div
            key={day.date.toISOString()}
            className={`
              relative border-r border-gray-200 last:border-r-0
              ${day.isToday ? 'bg-blue-50/30' : ''}
            `}
          >
            {/* 時間グリッド */}
            {hours.map((hour) => {
              const overlapCount = getOverlapCount(day.date, hour);
              const totalUsers = users.length;
              const isFullOverlap = overlapCount === totalUsers && totalUsers > 0;

              return (
                <div
                  key={hour}
                  className={`
                    border-b border-gray-100
                    ${isFullOverlap ? 'bg-green-100' : ''}
                  `}
                  style={{ height: `${hourHeight}px` }}
                />
              );
            })}

            {/* 空き時間ブロック */}
            {dayAvailabilities.map((av, index) => {
              // 同じ時間帯に複数人の予定がある場合のオフセット計算
              const sameTimeSlots = dayAvailabilities.filter(
                (other) =>
                  other.startAt.getHours() === av.startAt.getHours() &&
                  other.id !== av.id
              );
              const slotIndex = dayAvailabilities
                .filter((other) => other.startAt <= av.startAt)
                .filter(
                  (other) =>
                    other.startAt.getHours() === av.startAt.getHours()
                )
                .indexOf(av);

              return (
                <AvailabilityBlock
                  key={av.id}
                  availability={av}
                  color={getUserColor(av.userId)}
                  userName={users.find((u) => u.id === av.userId)?.displayName ?? '不明'}
                  hourHeight={hourHeight}
                  offsetIndex={slotIndex}
                  totalInSlot={sameTimeSlots.length + 1}
                />
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
