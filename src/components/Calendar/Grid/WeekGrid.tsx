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
        <div className="flex flex-col h-full overflow-hidden">
            {/* Day Headers (Sticky) */}
            <div className="flex border-b-2 border-[var(--border-primary)] bg-[var(--bg-primary)] z-20 flex-shrink-0">
                <div className="w-14 border-r border-[var(--border-primary)] flex-shrink-0" /> {/* Spacer for TimeAxis */}
                {DAYS.map((i) => {
                    const date = addDays(weekStart, i);
                    const isToday = isSameDay(date, today);
                    return (
                        <div key={i} className="flex-1 text-center py-3 border-r border-[var(--border-primary)] last:border-r-0 min-w-0">
                            <div className="flex flex-col items-center gap-1">
                                <span className={clsx(
                                    "text-[11px] font-semibold uppercase tracking-wider",
                                    isToday ? "text-[var(--accent-blue)]" : "text-[var(--fg-secondary)]"
                                )}>
                                    {format(date, 'EEE', { locale: ja })}
                                </span>
                                <div
                                    className={clsx(
                                        "w-8 h-8 flex items-center justify-center rounded-full text-base font-medium transition-colors",
                                        isToday ? "bg-[var(--accent-blue)] text-white" : "text-[var(--fg-primary)] hover:bg-[var(--bg-hover)]"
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
            <div ref={scrollContainerRef} className="flex-1 overflow-y-auto relative calendar-scrollbar flex">
                {/* Time Axis (Left - Sticky) */}
                <div className="w-14 border-r border-[var(--border-primary)] bg-[var(--bg-primary)] flex-shrink-0 sticky left-0 z-10">
                    {HOURS.map((hour) => (
                        <div key={hour} className="h-[60px] relative flex items-start justify-end pr-3 pt-0.5">
                            {hour !== 0 && (
                                <span className="text-[10px] text-[var(--fg-secondary)] font-medium tabular-nums -translate-y-2">
                                    {hour}:00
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
                                    "flex-1 border-r border-[var(--border-primary)] last:border-r-0 relative min-w-0 transition-colors",
                                    isToday ? "bg-[var(--today-bg)]" : "hover:bg-[var(--bg-secondary)]"
                                )}
                                onMouseDown={(e) => handleMouseDown(e, dayIndex)}
                                onMouseMove={(e) => handleMouseMove(e, dayIndex)}
                            >
                                {/* Horizontal Grid Lines (30min intervals) */}
                                {HOURS.map((hour) => (
                                    <React.Fragment key={hour}>
                                        <div 
                                            className="absolute w-full border-b border-[var(--grid-line)] pointer-events-none" 
                                            style={{ top: `${hour * 60}px` }}
                                        />
                                        <div 
                                            className="absolute w-full border-b border-[var(--grid-line-light)] pointer-events-none" 
                                            style={{ top: `${hour * 60 + 30}px` }}
                                        />
                                    </React.Fragment>
                                ))}

                                {/* Overlap Highlights (全員空いてる時間) */}
                                {/* TODO: Calculate actual overlaps */}
                                {dayIndex === 1 && (
                                    <OverlapHighlight start={14} end={16} />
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
    );
}
