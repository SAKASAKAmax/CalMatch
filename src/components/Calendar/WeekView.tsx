'use client';

import { useState, useRef, useEffect } from 'react';
import clsx from 'clsx';
import { format, addDays, startOfWeek, isSameDay } from 'date-fns';

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const DAYS = Array.from({ length: 7 }, (_, i) => i); // 0-6

export default function WeekView() {
    const [selection, setSelection] = useState<{ start: number | null; end: number | null; dayIndex: number | null }>({
        start: null,
        end: null,
        dayIndex: null,
    });
    const [isDragging, setIsDragging] = useState(false);
    const gridRef = useRef<HTMLDivElement>(null);

    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 }); // Monday start

    const handleMouseDown = (dayIndex: number, hour: number) => {
        setIsDragging(true);
        setSelection({ start: hour, end: hour, dayIndex });
    };

    const handleMouseEnter = (dayIndex: number, hour: number) => {
        if (isDragging && selection.dayIndex === dayIndex) {
            setSelection((prev) => ({ ...prev, end: hour }));
        }
    };

    const handleMouseUp = () => {
        setIsDragging(false);
        // TODO: Save availability logic here
        console.log('Selected:', selection);
    };

    return (
        <div className="flex bg-[var(--bg-primary)] h-full overflow-hidden flex-col">
            {/* Header (Days) */}
            <div className="flex border-b border-[var(--border-primary)] ml-14">
                {DAYS.map((i) => {
                    const date = addDays(weekStart, i);
                    const isToday = isSameDay(date, today);
                    return (
                        <div key={i} className="flex-1 text-center py-4 border-r border-[var(--border-secondary)] last:border-r-0">
                            <div className={clsx("text-xs font-semibold uppercase mb-1", isToday ? "text-[var(--accent-blue)]" : "text-[var(--fg-secondary)]")}>
                                {format(date, 'EEE')}
                            </div>
                            <div className={clsx("text-2xl font-light w-8 h-8 flex items-center justify-center mx-auto rounded-full", isToday && "bg-[var(--accent-blue)] text-white")}>
                                {format(date, 'd')}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Grid (Time Slots) */}
            <div className="flex-1 overflow-y-auto relative custom-scrollbar">
                <div className="flex relative" ref={gridRef} onMouseLeave={handleMouseUp} onMouseUp={handleMouseUp}>

                    {/* Time Labels */}
                    <div className="w-14 flex-shrink-0 border-r border-[var(--border-primary)] bg-[var(--bg-primary)] sticky left-0 z-10">
                        {HOURS.map((hour) => (
                            <div key={hour} className="h-16 text-xs text-[var(--fg-secondary)] text-right pr-2 pt-2 relative">
                                {hour !== 0 && <span>{hour}:00</span>}
                            </div>
                        ))}
                    </div>

                    {/* Days Columns */}
                    {DAYS.map((dayIndex) => (
                        <div key={dayIndex} className="flex-1 border-r border-[var(--border-secondary)] last:border-r-0 relative min-w-[120px]">
                            {HOURS.map((hour) => {
                                const isSelected =
                                    selection.dayIndex === dayIndex &&
                                    selection.start !== null &&
                                    selection.end !== null &&
                                    hour >= Math.min(selection.start, selection.end) &&
                                    hour <= Math.max(selection.start, selection.end);

                                return (
                                    <div
                                        key={hour}
                                        className={clsx(
                                            "h-16 border-b border-[var(--border-secondary)] cursor-pointer transition-colors relative group",
                                            isSelected ? "bg-[var(--selection)]" : "hover:bg-[var(--bg-hover)]"
                                        )}
                                        onMouseDown={() => handleMouseDown(dayIndex, hour)}
                                        onMouseEnter={() => handleMouseEnter(dayIndex, hour)}
                                    >
                                        {/* Quarter Hour Markers (Visible on Hover/Selection for precision - future enhancement) */}
                                    </div>
                                );
                            })}

                            {/* Current Time Indicator Line */}
                            {isSameDay(addDays(weekStart, dayIndex), today) && (
                                <div
                                    className="absolute w-full border-t-2 border-[var(--time-marker)] z-20 pointer-events-none flex items-center"
                                    style={{ top: `${(today.getHours() * 60 + today.getMinutes()) / (24 * 60) * 100}%` }}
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
