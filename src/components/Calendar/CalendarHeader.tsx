import React from 'react';
import { ChevronLeft, ChevronRight, Users, Share2 } from 'lucide-react';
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
        <header className="flex items-center justify-between px-4 py-2.5 border-b-2 border-[var(--border-primary)] bg-[var(--bg-primary)] flex-shrink-0">
            <div className="flex items-center gap-3">
                <button onClick={onToday} className="notion-btn text-xs px-3 py-1.5">
                    今日
                </button>
                <div className="flex items-center gap-0.5">
                    <button onClick={onPrev} className="p-1.5 hover:bg-[var(--bg-hover)] rounded text-[var(--fg-primary)] transition-colors">
                        <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button onClick={onNext} className="p-1.5 hover:bg-[var(--bg-hover)] rounded text-[var(--fg-primary)] transition-colors">
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
                <h2 className="text-base font-semibold text-[var(--fg-primary)] tabular-nums">
                    {format(currentDate, 'yyyy年 M月', { locale: ja })}
                </h2>
                <div className="flex items-center gap-2 px-2.5 py-1 bg-[var(--bg-secondary)] rounded text-xs">
                    <Users className="w-3.5 h-3.5 text-[var(--fg-secondary)]" />
                    <span className="font-medium text-[var(--fg-secondary)]">3人</span>
                </div>
            </div>

            <div className="flex items-center gap-2">
                <button className="notion-btn text-xs flex items-center gap-1.5 px-3 py-1.5">
                    <Share2 className="w-3.5 h-3.5" />
                    共有
                </button>
                
                <button className="notion-btn primary text-xs px-4 py-1.5">
                    空き時間登録
                </button>
            </div>
        </header>
    );
}
