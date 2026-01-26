'use client';

import { useState, useMemo } from 'react';
import { startOfWeek, addWeeks, subWeeks } from 'date-fns';
import CalendarHeader from './CalendarHeader';
import WeekGrid from './Grid/WeekGrid';

// Todo: Move to a shared mock data file or fetch hook
const MOCK_EVENTS = [
    { id: '1', title: '英会話', start: 9, end: 10, dayIndex: 0, color: 'var(--color-orange)' },
    { id: '2', title: '移動 12:30', start: 12.5, end: 13, dayIndex: 0, color: 'var(--color-orange)' },
    { id: '3', title: '比較社会経営学', start: 10.33, end: 11.83, dayIndex: 2, color: 'var(--color-purple)' },
    { id: '4', title: '移動', start: 12, end: 13, dayIndex: 1, color: 'var(--color-orange)' },
    { id: '5', title: '【絶対やる】MIX', start: 14.75, end: 16.75, dayIndex: 1, color: 'var(--color-yellow)' },
    { id: '6', title: 'Ai勉強', start: 17.5, end: 19, dayIndex: 1, color: 'var(--color-yellow)' },
    { id: '7', title: 'Josysco勉強会', start: 20, end: 21, dayIndex: 1, color: 'var(--color-blue)' },
];

export default function WeekView() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [today] = useState(new Date());

    const weekStart = useMemo(() => startOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);

    const handlePrev = () => setCurrentDate(prev => subWeeks(prev, 1));
    const handleNext = () => setCurrentDate(prev => addWeeks(prev, 1));
    const handleToday = () => setCurrentDate(new Date());

    return (
        <div className="flex flex-col h-full bg-[var(--bg-primary)] overflow-hidden">
            <CalendarHeader
                currentDate={currentDate}
                onPrev={handlePrev}
                onNext={handleNext}
                onToday={handleToday}
            />
            <WeekGrid
                weekStart={weekStart}
                today={today}
                events={MOCK_EVENTS}
            />
        </div>
    );
}

