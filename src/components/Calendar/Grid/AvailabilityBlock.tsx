import React from 'react';
import { format } from 'date-fns';

interface AvailabilityBlockProps {
    start: number;
    end: number;
    title?: string;
    color: string;
    isGhost?: boolean;
}

export default function AvailabilityBlock({ start, end, title, color, isGhost = false }: AvailabilityBlockProps) {
    const top = start * 60;
    const height = Math.abs(end - start) * 60;

    return (
        <div
            className="absolute left-0.5 right-1.5 rounded-[3px] overflow-hidden border-l-[3px] z-10"
            style={{
                top: `${top}px`,
                height: `${Math.max(height, 15)}px`, // Minimum height visual
                backgroundColor: 'var(--bg-primary)',
                borderLeftColor: isGhost ? 'var(--accent-blue)' : color,
                boxShadow: isGhost ? '0 4px 6px rgba(0,0,0,0.15)' : '0 1px 2px rgba(0,0,0,0.1)',
                pointerEvents: isGhost ? 'none' : 'auto',
                opacity: isGhost ? 0.9 : 1,
            }}
        >
            {/* Tint Overlay */}
            <div
                className="absolute inset-0 opacity-15 pointer-events-none"
                style={{ backgroundColor: isGhost ? 'var(--accent-blue)' : color }}
            />

            {/* Content */}
            <div className="relative px-1.5 py-0.5">
                <div className="text-xs font-medium text-[var(--fg-primary)] truncate">
                    {title || (isGhost ? '(新規)' : '予定')}
                </div>
                <div className="text-[10px] text-[var(--fg-secondary)] whitespace-nowrap">
                    {format(new Date().setHours(Math.floor(start), (start % 1) * 60), 'HH:mm')} -
                    {format(new Date().setHours(Math.floor(end), (end % 1) * 60), 'HH:mm')}
                </div>
            </div>
        </div>
    );
}
