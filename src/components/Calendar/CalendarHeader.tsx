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
        <header className="flex items-center justify-between px-6 py-3 border-b border-[var(--border-primary)] bg-[var(--bg-primary)] flex-shrink-0">
            <div className="flex items-center gap-3">
                <h2 className="text-sm font-semibold text-[var(--fg-primary)] tabular-nums">
                    {format(currentDate, 'yyyy年1月', { locale: ja })} 第{weekNumber}週
                </h2>
            </div>

            <div className="flex items-center gap-2">
                <button 
                    onClick={onPrev} 
                    className="p-1 hover:bg-[var(--bg-hover)] rounded text-[var(--fg-primary)] transition-colors"
                >
                    <ChevronLeft className="w-4 h-4" />
                </button>
                <button 
                    onClick={onToday} 
                    className="px-3 py-1 text-xs font-medium hover:bg-[var(--bg-hover)] rounded transition-colors text-[var(--fg-primary)]"
                >
                    今日
                </button>
                <button 
                    onClick={onNext} 
                    className="p-1 hover:bg-[var(--bg-hover)] rounded text-[var(--fg-primary)] transition-colors"
                >
                    <ChevronRight className="w-4 h-4" />
                </button>
            </div>
        </header>
    );
}
