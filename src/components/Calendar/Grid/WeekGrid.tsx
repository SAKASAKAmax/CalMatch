import React, { useRef, useEffect, useState } from 'react';
import clsx from 'clsx';
import { format, addDays, isSameDay } from 'date-fns';
import { useCalendarDrag } from '../hooks/useCalendarDrag';
import AvailabilityBlock from './AvailabilityBlock';
// import OverlapHighlight from './OverlapHighlight'; // Will implement usage later

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DAYS = Array.from({ length: 7 }, (_, i) => i);

interface WeekGridProps {
    weekStart: Date;
    today: Date;
    events: any[]; // Todo: Define strict type
}

export default function WeekGrid({ weekStart, today, events }: WeekGridProps) {
    const gridRef = useRef<HTMLDivElement>(null);
    const { selection, startDrag, updateDrag, endDrag } = useCalendarDrag();
    const [currentTime, setCurrentTime] = useState<Date | null>(null);

    // Initial scroll to 8am (approx) if first load? 
    // For now simple rendering.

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
        <div className="flex flex-col flex-1 min-w-[700px]">
            {/* Day Headers (Sticky) */}
            <div className="flex border-b border-[var(--border-primary)] sticky top-0 bg-[var(--bg-primary)] z-20">
                <div className="w-12 border-r border-[var(--border-secondary)] flex-shrink-0" /> {/* Spacer for TimeAxis */}
                {DAYS.map((i) => {
                    const date = addDays(weekStart, i);
                    const isToday = isSameDay(date, today);
                    return (
                        <div key={i} className="flex-1 text-center py-2 border-r border-[var(--border-secondary)] last:border-r-0">
                            <div className="flex flex-col items-center">
                                <span className={clsx("text-[11px] font-medium uppercase mb-0.5", isToday ? "text-[var(--accent-red)]" : "text-[var(--fg-secondary)]")}>
                                    {format(date, 'EEE')}
                                </span>
                                <div
                                    className={clsx(
                                        "w-8 h-8 flex items-center justify-center rounded-full text-xl font-normal",
                                        isToday ? "bg-[var(--accent-red)] text-white" : "text-[var(--fg-primary)]"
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
            <div className="flex-1 overflow-y-auto relative custom-scrollbar flex">

                {/* Time Axis (Left) */}
                {/* Note: In a real sticky header setup, TimeAxis needs to scroll vertically with the grid
                    but stay fixed horizontally. 
                    Structure: 
                    Outer (Overflow Auto)
                      Inner (Flex)
                        TimeLabels (Sticky Left)
                        GridCols (Flex-1)
                */}
                <div className="w-12 border-r border-[var(--border-secondary)] bg-[var(--bg-primary)] flex-shrink-0 sticky left-0 z-10 text-right">
                    {HOURS.map((hour) => (
                        <div key={hour} className="h-[60px] relative pr-2">
                            {/* Label is visually aligned with the line, so it sits at the top = start of the hour */}
                            {hour !== 0 && (
                                <span className="relative -top-2.5 text-[10px] text-[var(--fg-secondary)]">{hour}</span>
                            )}
                        </div>
                    ))}
                </div>

                {/* Columns */}
                <div className="flex flex-1 relative" ref={gridRef} onMouseLeave={handleMouseUp} onMouseUp={handleMouseUp}>
                    {/* Background Grid Lines (Absolute to Container?) 
                         Or we just render borders on columns. Borders on columns is easier for flex layout.
                     */}

                    {DAYS.map((dayIndex) => (
                        <div
                            key={dayIndex}
                            className="flex-1 border-r border-[var(--border-secondary)] last:border-r-0 relative min-w-[100px]"
                            onMouseDown={(e) => handleMouseDown(e, dayIndex)}
                            onMouseMove={(e) => handleMouseMove(e, dayIndex)}
                        >
                            {/* Horizontal Lines */}
                            {HOURS.map((hour) => (
                                <div key={hour} className="absolute w-full border-b border-[var(--border-secondary)] pointer-events-none" style={{ top: `${hour * 60}px` }}></div>
                            ))}

                            {/* Existing Events */}
                            {events.filter(e => e.dayIndex === dayIndex).map(event => (
                                <AvailabilityBlock
                                    key={event.id}
                                    start={event.start}
                                    end={event.end}
                                    title={event.title}
                                    color={event.color}
                                />
                            ))}

                            {/* Ghost Event (Drag Selection) */}
                            {selection.dayIndex === dayIndex && selection.start !== null && selection.end !== null && (
                                <AvailabilityBlock
                                    start={Math.min(selection.start, selection.end)}
                                    end={Math.max(selection.start, selection.end)}
                                    color="var(--accent-blue)" // Not used for ghost logic fully but fallback
                                    isGhost={true}
                                />
                            )}

                            {/* Current Time Line */}
                            {currentTime && isSameDay(addDays(weekStart, dayIndex), today) && (
                                <div
                                    className="absolute w-full border-t-2 border-[var(--time-marker)] z-30 pointer-events-none flex items-center"
                                    style={{ top: `${(currentTime.getHours() * 60 + currentTime.getMinutes())}px` }}
                                >
                                    <div className="w-2 h-2 bg-[var(--time-marker)] rounded-full -ml-1" />
                                </div>
                            )}

                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
