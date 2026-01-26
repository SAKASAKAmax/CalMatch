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
            className="absolute left-0.5 right-0.5 rounded-sm overflow-hidden z-10 cursor-pointer group transition-shadow"
            style={{
                top: `${top}px`,
                height: `${Math.max(height, 20)}px`,
                backgroundColor: color,
                opacity: isGhost ? 0.7 : 0.9,
                boxShadow: isGhost 
                    ? '0 2px 4px rgba(0,0,0,0.1)' 
                    : '0 1px 2px rgba(0,0,0,0.08)',
            }}
            onClick={onClick}
        >
            {/* Content */}
            <div className="relative px-1.5 py-0.5 h-full flex flex-col justify-start">
                <div className="text-[11px] font-medium text-white truncate leading-tight">
                    {title || (isGhost ? '空き時間' : '予定')}
                </div>
                {height > 25 && (
                    <div className="text-[9px] text-white/90 mt-0.5">
                        {formatTime(start)} - {formatTime(end)}
                    </div>
                )}
                {userName && height > 40 && (
                    <div className="text-[9px] text-white/80 mt-0.5 truncate">
                        {userName}
                    </div>
                )}
            </div>
        </div>
    );
}
