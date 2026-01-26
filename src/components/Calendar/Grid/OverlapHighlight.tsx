import React from 'react';

interface OverlapHighlightProps {
    start: number;
    end: number;
    participantCount?: number;
}

export default function OverlapHighlight({ start, end, participantCount = 0 }: OverlapHighlightProps) {
    const top = start * 60;
    const height = (end - start) * 60;

    const formatTime = (hour: number) => {
        const h = Math.floor(hour);
        const m = Math.round((hour % 1) * 60);
        return `${h}:${m.toString().padStart(2, '0')}`;
    };

    return (
        <div
            className="absolute left-0.5 right-0.5 z-5 pointer-events-none rounded overflow-hidden"
            style={{
                top: `${top}px`,
                height: `${height}px`,
            }}
        >
            {/* Background pattern */}
            <div 
                className="absolute inset-0"
                style={{
                    background: 'linear-gradient(135deg, rgba(78, 201, 176, 0.08) 25%, transparent 25%, transparent 50%, rgba(78, 201, 176, 0.08) 50%, rgba(78, 201, 176, 0.08) 75%, transparent 75%, transparent)',
                    backgroundSize: '8px 8px',
                }}
            />
            
            {/* Border */}
            <div className="absolute inset-0 border-2 border-[var(--color-green)] rounded" style={{ borderStyle: 'dashed' }} />
            
            {/* Label */}
            <div className="absolute top-1 right-1 bg-[var(--color-green)] text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm flex items-center gap-1">
                <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path d="M8 3L4 7L2 5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                候補
            </div>
            
            {/* Time range indicator */}
            {height > 50 && (
                <div className="absolute bottom-1 left-1 bg-white/90 text-[var(--color-green)] text-[9px] font-semibold px-1.5 py-0.5 rounded shadow-sm tabular-nums">
                    {formatTime(start)} - {formatTime(end)}
                </div>
            )}

            {/* Participant count */}
            {participantCount > 0 && height > 35 && (
                <div className="absolute top-1 left-1 bg-white/90 text-[var(--color-green)] text-[9px] font-semibold px-1.5 py-0.5 rounded shadow-sm">
                    {participantCount}人全員OK
                </div>
            )}
        </div>
    );
}
