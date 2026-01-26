'use client';

import { WeekDay } from '@/types';
import { formatDate } from '@/utils/dateUtils';

interface CalendarHeaderProps {
  weekDays: WeekDay[];
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onToday: () => void;
}

export default function CalendarHeader({
  weekDays,
  onPrevWeek,
  onNextWeek,
  onToday,
}: CalendarHeaderProps) {
  // 週の期間を表示用にフォーマット
  const weekRange = weekDays.length > 0 
    ? `${weekDays[0].date.getFullYear()}年 ${formatDate(weekDays[0].date)} - ${formatDate(weekDays[6].date)}`
    : '';

  return (
    <div className="bg-white border-b border-gray-200">
      {/* ナビゲーション */}
      <div className="flex items-center justify-between px-4 py-3">
        <h1 className="text-xl font-bold text-gray-800">日程調整</h1>
        <div className="flex items-center gap-2">
          <button
            onClick={onPrevWeek}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="前週"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={onToday}
            className="px-3 py-1 text-sm font-medium text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            今日
          </button>
          <button
            onClick={onNextWeek}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="次週"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
        <span className="text-sm text-gray-600">{weekRange}</span>
      </div>

      {/* 曜日ヘッダー */}
      <div className="grid grid-cols-[60px_repeat(7,1fr)] border-t border-gray-200">
        {/* 時間軸用の空白 */}
        <div className="border-r border-gray-200" />
        
        {/* 曜日 */}
        {weekDays.map((day) => (
          <div
            key={day.date.toISOString()}
            className={`
              flex flex-col items-center py-2 border-r border-gray-200 last:border-r-0
              ${day.isToday ? 'bg-blue-50' : ''}
            `}
          >
            <span className={`text-xs font-medium ${day.isToday ? 'text-blue-600' : 'text-gray-500'}`}>
              {day.dayOfWeek}
            </span>
            <span className={`
              text-lg font-semibold mt-0.5
              ${day.isToday 
                ? 'text-white bg-blue-600 w-8 h-8 rounded-full flex items-center justify-center' 
                : 'text-gray-800'
              }
            `}>
              {day.date.getDate()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
