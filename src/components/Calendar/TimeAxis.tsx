import React from 'react';

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export default function TimeAxis() {
    return (
        <div className="w-12 flex-shrink-0 bg-[var(--bg-primary)] select-none border-r border-[var(--border-secondary)]">
            {HOURS.map((hour) => (
                <div key={hour} className="h-[60px] relative">
                    {/* Show time label except for 0:00 if desired, or all. Notion shows all but usually small. */}
                    {hour !== 0 && (
                        <div className="absolute -top-2 right-2 text-[10px] text-[var(--fg-secondary)] font-medium tabular-nums">
                            {hour}:00
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
}
