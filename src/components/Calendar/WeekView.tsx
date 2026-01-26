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
    const [currentTime, setCurrentTime] = useState<Date | null>(null);
    const [today, setToday] = useState<Date | null>(null);
    const [isDragging, setIsDragging] = useState(false);
    const gridRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        setToday(new Date());
        setCurrentTime(new Date());
        const interval = setInterval(() => setCurrentTime(new Date()), 60000);
        return () => clearInterval(interval);
    }, []);

    const weekStart = today ? startOfWeek(today, { weekStartsOn: 1 }) : new Date(); // Fallback to now, but rendering waits for today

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

    // Mock Events for visualization
    const events = [
        { id: '1', title: '英会話', start: 9, end: 10, dayIndex: 0, color: 'var(--color-orange)' },
        { id: '2', title: '移動 12:30', start: 12.5, end: 13, dayIndex: 0, color: 'var(--color-orange)' },
        { id: '3', title: '比較社会経営学', start: 10.33, end: 11.83, dayIndex: 2, color: 'var(--color-purple)' }, // 10:20 - 11:50
        { id: '4', title: '移動', start: 12, end: 13, dayIndex: 1, color: 'var(--color-orange)' },
        { id: '5', title: '【絶対やる】MIX', start: 14.75, end: 16.75, dayIndex: 1, color: 'var(--color-yellow)' },
        { id: '6', title: 'Ai勉強', start: 17.5, end: 19, dayIndex: 1, color: 'var(--color-yellow)' },
        { id: '7', title: 'Josysco勉強会', start: 20, end: 21, dayIndex: 1, color: 'var(--color-blue)' },
    ];

    if (!today) return null; // Prevent mismatched rendering

    return (
        <div className="flex bg-[var(--bg-primary)] h-full overflow-hidden flex-col">
            {/* Header (Days) */}
            <div className="flex border-b border-[var(--border-primary)] ml-14">
                {DAYS.map((i) => {
                    const date = addDays(weekStart, i);
                    const isToday = isSameDay(date, today);
                    return (
                        <div key={i} className="flex-1 text-center py-3 border-r border-[var(--border-secondary)] last:border-r-0">
                            <div className="flex items-baseline justify-center gap-1 group">
                                <span className={clsx("text-[11px] font-medium uppercase", isToday ? "text-[var(--accent-red)]" : "text-[var(--fg-secondary)]")}>
                                    {format(date, 'EEE')}
                                </span>
                                <span
                                    className={clsx(
                                        "text-xl font-light w-7 h-7 flex items-center justify-center rounded-full",
                                        isToday
                                            ? "bg-[var(--accent-red)] text-white font-medium"
                                            : "text-[var(--fg-primary)] group-hover:bg-[var(--bg-hover)]"
                                    )}
                                >
                                    {format(date, 'd')}
                                </span>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Grid (Time Slots) */}
            <div className="flex-1 overflow-y-auto relative custom-scrollbar">
                <div className="flex relative min-h-[1440px]" ref={gridRef} onMouseLeave={handleMouseUp} onMouseUp={handleMouseUp}>

                    {/* Time Labels */}
                    <div className="w-14 flex-shrink-0 bg-[var(--bg-primary)] select-none">
                        {HOURS.map((hour) => (
                            <div key={hour} className="h-[60px] text-[10px] text-[var(--fg-secondary)] text-right pr-2 relative -top-2">
                                {hour !== 0 && <span>{hour}:00</span>}
                            </div>
                        ))}
                    </div>

                    {/* Days Columns */}
                    {DAYS.map((dayIndex) => (
                        <div key={dayIndex} className="flex-1 border-r border-[var(--border-secondary)] last:border-r-0 relative min-w-[120px]">
                            {/* Horizontal Grid Lines */}
                            {HOURS.map((hour) => (
                                <div key={hour} className="absolute w-full border-b border-[var(--border-secondary)]" style={{ top: `${hour * 60}px` }}></div>
                            ))}

                            {/* Render Events */}
                            {events.filter(e => e.dayIndex === dayIndex).map(event => (
                                <div
                                    key={event.id}
                                    className="absolute left-0.5 right-1 rounded-[3px] px-1.5 py-0.5 text-xs overflow-hidden border-l-[3px]"
                                    style={{
                                        top: `${event.start * 60}px`,
                                        height: `${(event.end - event.start) * 60}px`,
                                        backgroundColor: 'var(--bg-primary)',
                                        borderLeftColor: event.color,
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                                    }}
                                >
                                    {/* Overlay for background tint */}
                                    <div
                                        className="absolute inset-0 opacity-15 pointer-events-none"
                                        style={{ backgroundColor: event.color }}
                                    />
                                    <div className="relative z-10 font-medium text-[var(--fg-primary)] truncate">
                                        {event.title}
                                    </div>
                                    <div className="relative z-10 text-[10px] text-[var(--fg-secondary)]">
                                        {format(new Date().setHours(Math.floor(event.start), (event.start % 1) * 60), 'HH:mm')} -
                                        {format(new Date().setHours(Math.floor(event.end), (event.end % 1) * 60), 'HH:mm')}
                                    </div>
                                </div>
                            ))}

                            {/* Selection Drag Layer */}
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
                                            "absolute w-full h-[60px] cursor-pointer z-0",
                                            isSelected ? "bg-[var(--selection)]" : "hover:bg-transparent" // Hover handled by parent or transparent
                                        )}
                                        style={{ top: `${hour * 60}px` }}
                                        onMouseDown={() => handleMouseDown(dayIndex, hour)}
                                        onMouseEnter={() => handleMouseEnter(dayIndex, hour)}
                                    />
                                );
                            })}


                            {/* Current Time Indicator Line */}
                            {currentTime && isSameDay(addDays(weekStart, dayIndex), today) && (
                                <div
                                    className="absolute w-full border-t-2 border-[var(--time-marker)] z-20 pointer-events-none flex items-center"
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
