import React, { useRef, useEffect, useState } from 'react';
import clsx from 'clsx';
import { format, addDays, isSameDay } from 'date-fns';
import { ja } from 'date-fns/locale';
import { useCalendarDrag } from '../hooks/useCalendarDrag';
import AvailabilityBlock from './AvailabilityBlock';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DAYS = Array.from({ length: 7 }, (_, i) => i);

interface WeekGridProps {
    weekStart: Date;
    today: Date;
    eventId?: string;
}

export default function WeekGrid({ weekStart, today, eventId }: WeekGridProps) {
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const { selection, startDrag, updateDrag, endDrag } = useCalendarDrag();
    const [currentTime, setCurrentTime] = useState<Date | null>(null);
    const [availabilities, setAvailabilities] = useState<any[]>([]);

    useEffect(() => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = 8 * 60;
        }
    }, []);

    useEffect(() => {
        setCurrentTime(new Date());
        const interval = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(interval);
    }, []);

    const handleMouseDown = (e: React.MouseEvent, dayIndex: number) => {
        if (e.button !== 0) return;
        e.preventDefault();
        const rect = e.currentTarget.getBoundingClientRect();
        const offsetY = e.clientY - rect.top + (scrollContainerRef.current?.scrollTop || 0);
        startDrag(dayIndex, offsetY);
    };

    const handleMouseMove = (e: React.MouseEvent, dayIndex: number) => {
        if (!selection.dayIndex) return;
        const rect = e.currentTarget.getBoundingClientRect();
        const offsetY = e.clientY - rect.top + (scrollContainerRef.current?.scrollTop || 0);
        updateDrag(dayIndex, offsetY);
    };

    const handleMouseUp = () => {
        const result = endDrag();
        if (result.start !== null && result.end !== null && result.dayIndex !== null) {
            const newAvailability = {
                id: Date.now().toString(),
                start: Math.min(result.start, result.end),
                end: Math.max(result.start, result.end),
                dayIndex: result.dayIndex,
                color: '#f8935a',
                userName: 'あなた'
            };
            setAvailabilities(prev => [...prev, newAvailability]);
        }
    };

    return (
        <div className="flex flex-col h-full w-full bg-white">
            {/* Day Headers */}
            <div className="flex border-b border-[var(--color-border)] bg-white flex-shrink-0">
                <div className="w-16 flex-shrink-0 border-r border-[var(--color-border)]" />
                {DAYS.map((i) => {
                    const date = addDays(weekStart, i);
                    const isToday = isSameDay(date, today);
                    return (
                        <div key={i} className="flex-1 py-3 text-center border-r border-[var(--color-border)] last:border-r-0">
                            <div className="text-xs font-semibold uppercase text-[var(--color-text-tertiary)] mb-1.5 tracking-wide">
                                {format(date, 'EEE', { locale: ja })}
                            </div>
                            <div
                                className={clsx(
                                    "w-8 h-8 mx-auto flex items-center justify-center rounded-full text-sm font-semibold transition-all",
                                    isToday 
                                        ? "bg-[var(--color-primary)] text-white shadow-md" 
                                        : "text-[var(--color-text-primary)] hover:bg-[var(--color-surface-hover)]"
                                )}
                            >
                                {format(date, 'd')}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Grid */}
            <div ref={scrollContainerRef} className="flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
                <div className="flex min-h-[1440px]">
                    {/* Time Axis */}
                    <div className="w-16 flex-shrink-0 border-r border-[var(--color-border)] bg-[var(--color-surface)]">
                        {HOURS.map((hour) => (
                            <div key={hour} className="h-[60px] relative pr-2.5 pt-0.5 text-right">
                                {hour > 0 && (
                                    <span className="text-xs text-[var(--color-text-tertiary)] font-medium">
                                        {hour}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Day Columns */}
                    <div className="flex flex-1">
                        {DAYS.map((dayIndex) => {
                            const date = addDays(weekStart, dayIndex);
                            const isToday = isSameDay(date, today);
                            
                            return (
                                <div
                                    key={dayIndex}
                                    className={clsx(
                                        "flex-1 border-r border-[var(--color-border)] last:border-r-0 relative cursor-crosshair transition-colors",
                                        isToday ? "bg-[var(--color-calendar-today)]" : "bg-white hover:bg-[var(--color-surface)]"
                                    )}
                                    onMouseDown={(e) => handleMouseDown(e, dayIndex)}
                                    onMouseMove={(e) => handleMouseMove(e, dayIndex)}
                                    onMouseUp={handleMouseUp}
                                    onMouseLeave={handleMouseUp}
                                >
                                    {/* Grid Lines */}
                                    {HOURS.map((hour) => (
                                        <div 
                                            key={hour}
                                            className="absolute w-full border-b border-[var(--color-calendar-line)]" 
                                            style={{ top: `${hour * 60}px` }}
                                        />
                                    ))}

                                    {/* Availabilities */}
                                    {availabilities
                                        .filter(a => a.dayIndex === dayIndex)
                                        .map(avail => (
                                            <AvailabilityBlock
                                                key={avail.id}
                                                start={avail.start}
                                                end={avail.end}
                                                title="空き時間"
                                                color={avail.color}
                                                userName={avail.userName}
                                            />
                                        ))
                                    }

                                    {/* Ghost Block */}
                                    {selection.dayIndex === dayIndex && selection.start !== null && selection.end !== null && (
                                        <AvailabilityBlock
                                            start={Math.min(selection.start, selection.end)}
                                            end={Math.max(selection.start, selection.end)}
                                            title="空き時間"
                                            color="var(--color-primary)"
                                            isGhost={true}
                                        />
                                    )}

                                    {/* Current Time Line */}
                                    {currentTime && isToday && (
                                        <div
                                            className="absolute w-full z-30 pointer-events-none"
                                            style={{ top: `${currentTime.getHours() * 60 + currentTime.getMinutes()}px` }}
                                        >
                                            <div className="flex items-center">
                                                <div className="w-2.5 h-2.5 bg-[var(--color-danger)] rounded-full -ml-1.5 shadow-sm" />
                                                <div className="flex-1 border-t-2 border-[var(--color-danger)]" />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
