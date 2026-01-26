'use client';

import { useState, useMemo } from 'react';
import CalendarHeader from './CalendarHeader';
import TimeAxis from './TimeAxis';
import WeekGrid from './WeekGrid';
import UserLegend from './UserLegend';
import { User, Availability } from '@/types';
import { getWeekDays, getMonday } from '@/utils/dateUtils';

interface WeekCalendarProps {
  users: User[];
  availabilities: Availability[];
}

export default function WeekCalendar({ users, availabilities }: WeekCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const hourHeight = 48; // 1時間あたりの高さ（px）

  const weekDays = useMemo(() => getWeekDays(currentDate), [currentDate]);

  const handlePrevWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentDate(newDate);
  };

  const handleNextWeek = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentDate(newDate);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* ヘッダー */}
      <CalendarHeader
        weekDays={weekDays}
        onPrevWeek={handlePrevWeek}
        onNextWeek={handleNextWeek}
        onToday={handleToday}
      />

      {/* カレンダー本体 */}
      <div className="flex-1 flex overflow-hidden">
        {/* 時間軸 */}
        <div className="w-[60px] border-r border-gray-200 bg-white overflow-y-auto">
          <TimeAxis hourHeight={hourHeight} />
        </div>

        {/* 週グリッド */}
        <div className="flex-1 overflow-y-auto bg-white">
          <div style={{ height: `${hourHeight * 24}px` }} className="relative">
            <WeekGrid
              weekDays={weekDays}
              users={users}
              availabilities={availabilities}
              hourHeight={hourHeight}
            />
          </div>
        </div>
      </div>

      {/* ユーザー凡例 */}
      <UserLegend users={users} />
    </div>
  );
}
