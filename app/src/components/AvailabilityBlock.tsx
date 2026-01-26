'use client';

import { Availability } from '@/types';

interface AvailabilityBlockProps {
  availability: Availability;
  color: string;
  userName: string;
  hourHeight: number;
  offsetIndex: number;
  totalInSlot: number;
}

export default function AvailabilityBlock({
  availability,
  color,
  userName,
  hourHeight,
  offsetIndex,
  totalInSlot,
}: AvailabilityBlockProps) {
  const startHour = availability.startAt.getHours();
  const startMinute = availability.startAt.getMinutes();
  const endHour = availability.endAt.getHours();
  const endMinute = availability.endAt.getMinutes();

  // 位置とサイズを計算
  const top = (startHour + startMinute / 60) * hourHeight;
  const height = ((endHour - startHour) + (endMinute - startMinute) / 60) * hourHeight;

  // 重なりがある場合の幅とオフセット
  const width = totalInSlot > 1 ? `${100 / totalInSlot}%` : '90%';
  const left = totalInSlot > 1 ? `${(100 / totalInSlot) * offsetIndex}%` : '5%';

  // 時間表示
  const formatTimeShort = (date: Date) => {
    return `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  return (
    <div
      className="absolute rounded-md shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
      style={{
        top: `${top}px`,
        height: `${height}px`,
        width,
        left,
        backgroundColor: `${color}20`,
        borderLeft: `3px solid ${color}`,
      }}
    >
      <div className="p-1 h-full">
        <p
          className="text-xs font-medium truncate"
          style={{ color }}
        >
          {userName}
        </p>
        {height > 40 && (
          <p className="text-xs text-gray-500 truncate">
            {formatTimeShort(availability.startAt)} - {formatTimeShort(availability.endAt)}
          </p>
        )}
      </div>
    </div>
  );
}
