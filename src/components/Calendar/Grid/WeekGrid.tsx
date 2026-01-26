import React, { useRef, useEffect, useState } from 'react';
import clsx from 'clsx';
import { format, addDays, isSameDay } from 'date-fns';
import { ja } from 'date-fns/locale';
import { useCalendarDrag } from '../hooks/useCalendarDrag';
import AvailabilityBlock from './AvailabilityBlock';
import OverlapHighlight from './OverlapHighlight';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DAYS = Array.from({ length: 7 }, (_, i) => i);

interface WeekGridProps {
    weekStart: Date;
    today: Date;
    events: any[]; // Todo: Define strict type
}

export default function WeekGrid({ weekStart, today, events }: WeekGridProps) {
    const gridRef = useRef<HTMLDivElement>(null);
    const scrollContainerRef = useRef<HTMLDivElement>(null);
    const { selection, startDrag, updateDrag, endDrag } = useCalendarDrag();
    const [currentTime, setCurrentTime] = useState<Date | null>(null);

    // Auto scroll to 8am on mount
    useEffect(() => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTop = 8 * 60; // 8am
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
        const offsetY = e.clientY - rect.top;
        startDrag(dayIndex, offsetY);
    };

    const handleMouseMove = (e: React.MouseEvent, dayIndex: number) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const offsetY = e.clientY - rect.top;
        updateDrag(dayIndex, offsetY);
    };

    const handleMouseUp = () => {
        const result = endDrag();
        if (result.start !== null) {
            console.log('Drag finished:', result);
            // Here we would call an onEventCreate prop
        }
    };

    return (
        <div className="flex flex-col h-full w-full bg-white">
            {/* Day Headers */}
            <div className="flex border-b border-[#e0e0e0] bg-white z-20 flex-shrink-0">
                <div className="w-12 flex-shrink-0 border-r border-[#e0e0e0]" />
                {DAYS.map((i) => {
                    const date = addDays(weekStart, i);
                    const isToday = isSameDay(date, today);
                    return (
                        <div key={i} className="flex-1 text-center py-2 border-r border-[#e0e0e0] last:border-r-0">
                            <div className="flex flex-col items-center">
                                <span className="text-[9px] font-medium uppercase text-[#9b9b9b] mb-1">
                                    {format(date, 'EEE', { locale: ja })}
                                </span>
                                <div
                                    className={clsx(
                                        "w-7 h-7 flex items-center justify-center rounded-full text-sm",
                                        isToday 
                                            ? "bg-[#eb5757] text-white font-semibold" 
                                            : "text-[#37352f] font-normal"
                                    )}
                                >
                                    {format(date, 'd')}
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Scrollable Grid Area */}
            <div ref={scrollContainerRef} className="flex-1 overflow-y-auto calendar-scrollbar bg-white">
                <div className="flex h-[1440px]">
                    {/* Time Axis */}
                    <div className="w-12 flex-shrink-0 bg-white border-r border-[#e0e0e0] sticky left-0 z-10">
                        {HOURS.map((hour) => (
                            <div key={hour} className="h-[60px] relative flex items-start justify-end pr-2">
                                {hour > 0 && (
                                    <span className="text-[10px] text-[#9b9b9b] font-normal -translate-y-2">
                                        {hour}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Columns */}
                    <div className="flex flex-1 relative" ref={gridRef} onMouseLeave={handleMouseUp} onMouseUp={handleMouseUp}>
                        {DAYS.map((dayIndex) => {
                            const date = addDays(weekStart, dayIndex);
                            const isToday = isSameDay(date, today);
                            
                            return (
                                <div
                                    key={dayIndex}
                                    className={clsx(
                                        "flex-1 border-r border-[#e0e0e0] last:border-r-0 relative cursor-crosshair",
                                        isToday ? "bg-[#fef9f5]" : "bg-white hover:bg-[#fafafa]"
                                    )}
                                    onMouseDown={(e) => handleMouseDown(e, dayIndex)}
                                    onMouseMove={(e) => handleMouseMove(e, dayIndex)}
                                >
                                    {/* Grid Lines */}
                                    {HOURS.map((hour) => (
                                        <div 
                                            key={hour}
                                            className="absolute w-full border-b border-[#f0f0f0] pointer-events-none" 
                                            style={{ top: `${hour * 60}px` }}
                                        />
                                    ))}

                                    {/* Overlap Highlights */}
                                    {dayIndex === 1 && (
                                        <OverlapHighlight start={14} end={16} participantCount={3} />
                                    )}

                                    {/* Existing Events */}
                                    {events.filter(e => e.dayIndex === dayIndex).map(event => (
                                        <AvailabilityBlock
                                            key={event.id}
                                            start={event.start}
                                            end={event.end}
                                            title={event.title}
                                            color={event.color}
                                            userName={event.userName}
                                        />
                                    ))}

                                    {/* Ghost Event (Drag Selection) */}
                                    {selection.dayIndex === dayIndex && selection.start !== null && selection.end !== null && (
                                        <AvailabilityBlock
                                            start={Math.min(selection.start, selection.end)}
                                            end={Math.max(selection.start, selection.end)}
                                            title="空き時間"
                                            color="var(--accent-blue)"
                                            isGhost={true}
                                        />
                                    )}

                                    {/* Current Time Indicator */}
                                    {currentTime && isToday && (
                                        <div
                                            className="absolute w-full z-30 pointer-events-none"
                                            style={{ top: `${(currentTime.getHours() * 60 + currentTime.getMinutes())}px` }}
                                        >
                                            <div className="flex items-center">
                                                <div className="w-2.5 h-2.5 bg-[var(--time-marker)] rounded-full -ml-1.5 shadow-sm" />
                                                <div className="flex-1 border-t-2 border-[var(--time-marker)]" />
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
