'use client';

import { useState, useMemo } from 'react';
import { startOfWeek, addWeeks, subWeeks } from 'date-fns';
import CalendarHeader from './CalendarHeader';
import WeekGrid from './Grid/WeekGrid';

// Mock events with multiple users
const MOCK_EVENTS = [
    // User 1 (サカモト) - Orange
    { id: '1', title: '英会話', start: 9, end: 10, dayIndex: 0, color: 'var(--color-orange)', userName: 'サカモト' },
    { id: '2', title: '移動', start: 12.5, end: 13, dayIndex: 0, color: 'var(--color-orange)', userName: 'サカモト' },
    { id: '3', title: '比較社会経営学', start: 10.33, end: 11.83, dayIndex: 2, color: 'var(--color-orange)', userName: 'サカモト' },
    { id: '4', title: '移動', start: 12, end: 13, dayIndex: 1, color: 'var(--color-orange)', userName: 'サカモト' },
    
    // User 2 (田中) - Purple  
    { id: '5', title: 'ミーティング', start: 10, end: 11, dayIndex: 1, color: 'var(--color-purple)', userName: '田中' },
    { id: '6', title: '資料作成', start: 13, end: 14, dayIndex: 1, color: 'var(--color-purple)', userName: '田中' },
    { id: '7', title: '打ち合わせ', start: 9, end: 10.5, dayIndex: 2, color: 'var(--color-purple)', userName: '田中' },
    
    // User 3 (鈴木) - Blue
    { id: '8', title: '開発作業', start: 9, end: 12, dayIndex: 1, color: 'var(--color-blue)', userName: '鈴木' },
    { id: '9', title: 'レビュー', start: 13, end: 14, dayIndex: 1, color: 'var(--color-blue)', userName: '鈴木' },
    { id: '10', title: '設計', start: 10, end: 12, dayIndex: 2, color: 'var(--color-blue)', userName: '鈴木' },
];

export default function WeekView() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [today] = useState(new Date());

    const weekStart = useMemo(() => startOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);

    const handlePrev = () => setCurrentDate(prev => subWeeks(prev, 1));
    const handleNext = () => setCurrentDate(prev => addWeeks(prev, 1));
    const handleToday = () => setCurrentDate(new Date());

    return (
        <div className="flex flex-col h-full w-full bg-[var(--bg-primary)]">
            <CalendarHeader
                currentDate={currentDate}
                onPrev={handlePrev}
                onNext={handleNext}
                onToday={handleToday}
            />
            <div className="flex-1 overflow-hidden">
                <WeekGrid
                    weekStart={weekStart}
                    today={today}
                    events={MOCK_EVENTS}
                />
            </div>
        </div>
    );
}

