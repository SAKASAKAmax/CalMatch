import { useState, useCallback } from 'react';

const SNAP_MINUTES = 15;
const PER_HOUR_HEIGHT = 60;

export type SelectionState = {
    start: number | null;
    end: number | null;
    dayIndex: number | null;
};

export function useCalendarDrag() {
    const [selection, setSelection] = useState<SelectionState>({
        start: null,
        end: null,
        dayIndex: null,
    });
    const [isDragging, setIsDragging] = useState(false);

    const getHourFromOffsetY = useCallback((offsetY: number) => {
        const rawHours = offsetY / PER_HOUR_HEIGHT;
        const snappedHours = Math.round((rawHours * 60) / SNAP_MINUTES) * SNAP_MINUTES / 60;
        return Math.max(0, Math.min(24, snappedHours));
    }, []);

    const startDrag = useCallback((dayIndex: number, offsetY: number) => {
        const start = getHourFromOffsetY(offsetY);
        setIsDragging(true);
        setSelection({
            start,
            end: start + (SNAP_MINUTES / 60),
            dayIndex,
        });
    }, [getHourFromOffsetY]);

    const updateDrag = useCallback((dayIndex: number, offsetY: number) => {
        if (!isDragging) return;
        // Prevent switching days during drag if strict column locking is desired, 
        // but here we expect the mouseMove to be attached to the specific column or global grid.
        // If global, we'd need to know the dayIndex of the current hover.
        // For now assuming we update selection based on the current dayIndex passed in.

        // Note: If we want to prevent jumping between days, we should check against selection.dayIndex
        if (selection.dayIndex !== null && selection.dayIndex !== dayIndex) return;

        const current = getHourFromOffsetY(offsetY);
        setSelection((prev) => ({ ...prev, end: current }));
    }, [isDragging, selection.dayIndex, getHourFromOffsetY]);

    const endDrag = useCallback(() => {
        setIsDragging(false);
        // Return the final selection to be used by the caller
        const finalSelection = { ...selection };
        setSelection({ start: null, end: null, dayIndex: null });
        return finalSelection;
    }, [selection]);

    return {
        selection,
        isDragging,
        startDrag,
        updateDrag,
        endDrag,
        getHourFromOffsetY
    };
}
