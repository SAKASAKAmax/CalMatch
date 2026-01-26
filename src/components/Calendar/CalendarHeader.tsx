import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, getWeek } from 'date-fns';
import { ja } from 'date-fns/locale';

interface CalendarHeaderProps {
    currentDate: Date;
    onPrev: () => void;
    onNext: () => void;
    onToday: () => void;
}

export default function CalendarHeader({ currentDate, onPrev, onNext, onToday }: CalendarHeaderProps) {
    const weekNumber = getWeek(currentDate, { locale: ja });
    
    return (
        <header className="flex items-center justify-between px-6 py-3 bg-white border-b border-[var(--color-border)]">
            <div className="flex items-center gap-4">
                <h2 className="text-base font-semibold">
                    {format(currentDate, 'yyyy年M月', { locale: ja })}
                </h2>
                <span className="text-sm text-[var(--color-text-secondary)]">
                    第{weekNumber}週
                </span>
            </div>

            <div className="flex items-center gap-1">
                <button 
                    onClick={onPrev} 
                    className="p-2 hover:bg-[var(--color-surface-hover)] rounded-lg transition-colors"
                    aria-label="前の週"
                >
                    <ChevronLeft className="w-5 h-5" strokeWidth={2} />
                </button>
                <button 
                    onClick={onToday} 
                    className="px-4 py-2 text-sm font-medium hover:bg-[var(--color-surface-hover)] rounded-lg transition-colors"
                >
                    今日
                </button>
                <button 
                    onClick={onNext} 
                    className="p-2 hover:bg-[var(--color-surface-hover)] rounded-lg transition-colors"
                    aria-label="次の週"
                >
                    <ChevronRight className="w-5 h-5" strokeWidth={2} />
                </button>
            </div>
        </header>
    );
}
