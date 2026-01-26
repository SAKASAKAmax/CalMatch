import React from 'react';
import { format } from 'date-fns';

interface AvailabilityBlockProps {
    start: number;
    end: number;
    title?: string;
    color: string;
    isGhost?: boolean;
    userName?: string;
    onClick?: () => void;
}

export default function AvailabilityBlock({ 
    start, 
    end, 
    title, 
    color, 
    isGhost = false,
    userName,
    onClick 
}: AvailabilityBlockProps) {
    const top = start * 60;
    const height = Math.abs(end - start) * 60;

    const formatTime = (hour: number) => {
        const h = Math.floor(hour);
        const m = Math.round((hour % 1) * 60);
        return `${h}:${m.toString().padStart(2, '0')}`;
    };

    return (
        <div
            className="absolute left-1 right-1 rounded overflow-hidden border-l-[3px] z-10 cursor-pointer group transition-all"
            style={{
                top: `${top}px`,
                height: `${Math.max(height, 20)}px`,
                backgroundColor: isGhost ? 'var(--bg-primary)' : 'var(--bg-primary)',
                borderLeftColor: color,
                boxShadow: isGhost 
                    ? '0 2px 8px rgba(11, 108, 255, 0.3)' 
                    : '0 1px 3px rgba(0,0,0,0.12)',
                opacity: isGhost ? 0.85 : 1,
            }}
            onClick={onClick}
        >
            {/* Tint Overlay */}
            <div
                className="absolute inset-0 pointer-events-none group-hover:opacity-25 transition-opacity"
                style={{ 
                    backgroundColor: color,
                    opacity: isGhost ? 0.12 : 0.08
                }}
            />

            {/* Content */}
            <div className="relative px-2 py-1 h-full flex flex-col justify-center">
                {userName && height > 30 && (
                    <div className="text-[10px] text-[var(--fg-secondary)] truncate mb-0.5">
                        {userName}
                    </div>
                )}
                <div className="text-xs font-medium text-[var(--fg-primary)] truncate leading-tight">
                    {title || (isGhost ? '空き時間' : '予定')}
                </div>
                {height > 40 && (
                    <div className="text-[10px] text-[var(--fg-secondary)] mt-0.5 tabular-nums">
                        {formatTime(start)} - {formatTime(end)}
                    </div>
                )}
            </div>

            {/* Hover indicator */}
            {!isGhost && (
                <div className="absolute inset-0 border border-transparent group-hover:border-[var(--fg-primary)] group-hover:border-opacity-20 rounded pointer-events-none transition-all" />
            )}
        </div>
    );
}
