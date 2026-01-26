'use client';

import { useState, useMemo } from 'react';
import { startOfWeek, addWeeks, subWeeks } from 'date-fns';
import CalendarHeader from './CalendarHeader';
import WeekGrid from './Grid/WeekGrid';

interface WeekViewProps {
    eventId?: string;
}

export default function WeekView({ eventId }: WeekViewProps) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [today] = useState(new Date());

    const weekStart = useMemo(() => startOfWeek(currentDate, { weekStartsOn: 1 }), [currentDate]);

    const handlePrev = () => setCurrentDate(prev => subWeeks(prev, 1));
    const handleNext = () => setCurrentDate(prev => addWeeks(prev, 1));
    const handleToday = () => setCurrentDate(new Date());

    return (
        <div className="flex flex-col h-full w-full bg-white">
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
                    eventId={eventId}
                />
            </div>
        </div>
    );
}

