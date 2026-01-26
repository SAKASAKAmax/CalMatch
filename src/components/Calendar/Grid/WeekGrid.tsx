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
        <div className="flex flex-col h-full w-full">
            {/* Day Headers */}
            <div className="flex border-b border-[#e0e0e0] bg-white flex-shrink-0">
                <div className="w-14 flex-shrink-0 border-r border-[#e0e0e0]" />
                {DAYS.map((i) => {
                    const date = addDays(weekStart, i);
                    const isToday = isSameDay(date, today);
                    return (
                        <div key={i} className="flex-1 py-2 text-center border-r border-[#e0e0e0] last:border-r-0">
                            <div className="text-[10px] font-medium uppercase text-[#9b9b9b] mb-1">
                                {format(date, 'EEE', { locale: ja })}
                            </div>
                            <div
                                className={clsx(
                                    "w-7 h-7 mx-auto flex items-center justify-center rounded-full text-sm",
                                    isToday ? "bg-[#eb5757] text-white font-semibold" : "text-[#37352f]"
                                )}
                            >
                                {format(date, 'd')}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Grid */}
            <div ref={scrollContainerRef} className="flex-1 overflow-y-auto">
                <div className="flex min-h-[1440px]">
                    {/* Time Axis */}
                    <div className="w-14 flex-shrink-0 border-r border-[#e0e0e0] bg-white">
                        {HOURS.map((hour) => (
                            <div key={hour} className="h-[60px] relative pr-2 pt-1 text-right">
                                {hour > 0 && (
                                    <span className="text-[10px] text-[#9b9b9b]">{hour}</span>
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
                                        "flex-1 border-r border-[#e0e0e0] last:border-r-0 relative cursor-crosshair",
                                        isToday ? "bg-[#fef9f5]" : "bg-white"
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
                                            className="absolute w-full border-b border-[#f0f0f0]" 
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
                                            color="#0b6cff"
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
                                                <div className="w-2 h-2 bg-[#eb5757] rounded-full -ml-1" />
                                                <div className="flex-1 border-t-2 border-[#eb5757]" />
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
