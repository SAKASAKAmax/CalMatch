'use client';

import { WeekDay } from '@/types';
import { formatDate } from '@/utils/dateUtils';

interface CalendarHeaderProps {
  weekDays: WeekDay[];
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onToday: () => void;
  scrollOffset?: number;
}

// その月の何週目かを計算
function getWeekOfMonth(date: Date): number {
  const firstDayOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
  const firstDayOfWeek = firstDayOfMonth.getDay();
  // 月曜始まりに調整
  const adjustedFirstDay = firstDayOfWeek === 0 ? 6 : firstDayOfWeek - 1;
  const dayOfMonth = date.getDate();
  return Math.ceil((dayOfMonth + adjustedFirstDay) / 7);
}

export default function CalendarHeader({
  weekDays,
  onPrevWeek,
  onNextWeek,
  onToday,
  scrollOffset = 0,
}: CalendarHeaderProps) {
  // 表示用の年月
  const displayDate = weekDays.length > 0 ? weekDays[3].date : new Date(); // 週の中央の日付を基準
  const year = displayDate.getFullYear();
  const month = displayDate.getMonth() + 1;
  const weekOfMonth = getWeekOfMonth(displayDate);

  return (
    <div className="bg-white border-b border-gray-200">
      {/* ナビゲーション */}
      <div className="flex items-center justify-between px-4 py-3">
        {/* 左側：年月と週 */}
        <div className="flex items-baseline gap-3">
          <h1 className="text-xl font-bold text-gray-800">
            {year} {month}月
          </h1>
          <span className="text-sm text-gray-500">{weekOfMonth}週目</span>
        </div>

        {/* 右側：ナビゲーションボタン */}
        <div className="flex items-center gap-1">
          <button
            onClick={onToday}
            className="px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors border border-gray-300"
          >
            今日
          </button>
          <button
            onClick={onPrevWeek}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
            aria-label="前週"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <button
            onClick={onNextWeek}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors text-gray-600"
            aria-label="次週"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      </div>

      {/* 曜日ヘッダー */}
      <div className="grid grid-cols-[60px_repeat(7,1fr)] border-t border-gray-200 overflow-hidden">
        {/* 時間軸用の空白 */}
        <div className="border-r border-gray-200" />
        
        {/* 曜日 */}
        <div 
          className="col-span-7 grid grid-cols-7"
          style={{
            transform: `translateX(${-scrollOffset}%)`,
          }}
        >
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
    </div>
  );
}
