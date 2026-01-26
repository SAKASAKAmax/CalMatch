import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format } from 'date-fns';
import { ja } from 'date-fns/locale';

interface CalendarHeaderProps {
    currentDate: Date;
    onPrev: () => void;
    onNext: () => void;
    onToday: () => void;
}

export default function CalendarHeader({ currentDate, onPrev, onNext, onToday }: CalendarHeaderProps) {
    return (
        <header className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-primary)] bg-[var(--bg-primary)] h-[52px] flex-shrink-0">
            <div className="flex items-center gap-4">
                <div className="flex items-center gap-1">
                    <button onClick={onToday} className="notion-btn">
                        今日
                    </button>
                    <div className="flex items-center gap-0.5 ml-2">
                        <button onClick={onPrev} className="p-1 hover:bg-[var(--bg-hover)] rounded text-[var(--fg-primary)]">
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button onClick={onNext} className="p-1 hover:bg-[var(--bg-hover)] rounded text-[var(--fg-primary)]">
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
                <h2 className="text-lg font-semibold text-[var(--fg-primary)] tabular-nums">
                    {format(currentDate, 'yyyy年 M月', { locale: ja })}
                </h2>
            </div>

            {/* Right side actions can go here (e.g. view switcher) */}
        </header>
    );
}
