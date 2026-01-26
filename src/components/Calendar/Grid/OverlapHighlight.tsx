import React from 'react';

// Placeholder logic for overlap highlighting. 
// In a real scenario, this would take multiple ranges and find the intersection.
// For now, it renders a visual block designed to look like a "perfect match".

interface OverlapHighlightProps {
    start: number;
    end: number;
}

export default function OverlapHighlight({ start, end }: OverlapHighlightProps) {
    const top = start * 60;
    const height = (end - start) * 60;

    return (
        <div
            className="absolute left-0 right-1 z-0 pointer-events-none"
            style={{
                top: `${top}px`,
                height: `${height}px`,
                background: 'repeating-linear-gradient(45deg, rgba(78, 201, 176, 0.1), rgba(78, 201, 176, 0.1) 10px, rgba(78, 201, 176, 0.2) 10px, rgba(78, 201, 176, 0.2) 20px)',
                border: '2px solid rgba(78, 201, 176, 0.5)',
                borderRadius: '4px',
            }}
        >
            <div className="absolute top-0 right-0 bg-[rgba(78,201,176,0.8)] text-white text-[9px] px-1 rounded-bl">
                MATCH
            </div>
        </div>
    );
}
