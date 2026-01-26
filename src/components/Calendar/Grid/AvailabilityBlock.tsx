import React from 'react';
import clsx from 'clsx';

interface AvailabilityBlockProps {
    start: number;
    end: number;
    title?: string;
    color: string;
    isGhost?: boolean;
    userName?: string;
    onClick?: () => void;
}

function formatTime(hour: number): string {
    const h = Math.floor(hour);
    const m = Math.round((hour % 1) * 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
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

    return (
        <div
            className={clsx(
                "absolute inset-x-1 rounded-lg transition-all cursor-pointer group",
                isGhost ? "opacity-60 shadow-lg" : "shadow-md hover:shadow-xl"
            )}
            style={{
                top: `${top}px`,
                height: `${Math.max(height, 20)}px`,
                backgroundColor: color,
                border: `2px solid ${isGhost ? 'transparent' : 'rgba(255,255,255,0.2)'}`,
                zIndex: isGhost ? 25 : 20
            }}
            onClick={onClick}
        >
            <div className="p-2 h-full flex flex-col text-white">
                <div className="text-xs font-semibold mb-0.5 truncate">
                    {formatTime(start)} - {formatTime(end)}
                </div>
                {userName && (
                    <div className="text-xs opacity-90 truncate">
                        {userName}
                    </div>
                )}
            </div>
            {!isGhost && (
                <div className="absolute inset-0 bg-black opacity-0 group-hover:opacity-10 transition-opacity rounded-lg" />
            )}
        </div>
    );
}
