'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calendar, Plus, Settings, User, Search, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import clsx from 'clsx';
import { useState } from 'react';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, startOfWeek, endOfWeek, isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';

export default function Sidebar() {
    const pathname = usePathname();
    const [currentMonth, setCurrentMonth] = useState(new Date());

    // Mini Calendar Logic
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 0 }); // Sunday start for mini cal
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 0 });
    const miniCalendarDays = eachDayOfInterval({ start: startDate, end: endDate });

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));

    const calendars = [
        { id: '1', name: 'sakasakamax2525@gmail...', color: 'var(--color-orange)', checked: true },
        { id: '2', name: 'サカモトの全ての予定', color: 'var(--color-yellow)', checked: true },
        { id: '3', name: 'プライベート デフォルト', color: 'var(--color-orange)', checked: true },
        { id: '4', name: '依頼納期', color: 'var(--color-blue)', checked: true },
        { id: '5', name: '大学関係', color: 'var(--color-purple)', checked: true },
    ];

    return (
        <aside className="w-[200px] border-r border-[#e0e0e0] bg-[#fafafa] h-screen flex flex-col flex-shrink-0 text-[12px]">
            {/* Header */}
            <div className="h-12 flex items-center px-4 border-b border-[#e0e0e0]">
                <h1 className="text-sm font-semibold text-[#37352f]">CalMatch</h1>
            </div>

            <div className="px-3 py-2 flex justify-between items-center text-[#9b9b9b]">
                <div className="flex gap-1">
                    <button onClick={prevMonth} className="hover:bg-[#efefef] p-1 rounded"><ChevronLeft className="w-4 h-4" /></button>
                    <button onClick={nextMonth} className="hover:bg-[#efefef] p-1 rounded"><ChevronRight className="w-4 h-4" /></button>
                </div>
            </div>

            {/* Mini Calendar */}
            <div className="px-3 mb-4">
                <div className="mb-1 font-semibold text-xs text-[#37352f]">
                    {format(currentMonth, 'yyyy年 M月')}
                </div>
                <div className="grid grid-cols-7 text-center mb-1">
                    {['日', '月', '火', '水', '木', '金', '土'].map(d => (
                        <div key={d} className="text-[9px] text-[#9b9b9b] font-medium">{d}</div>
                    ))}
                </div>
                <div className="grid grid-cols-7 text-center gap-y-0.5">
                    {miniCalendarDays.map((day, i) => {
                        const isCurrentMonth = isSameMonth(day, monthStart);
                        const isToday = isSameDay(day, new Date());
                        return (
                            <div
                                key={i}
                                className={clsx(
                                    "w-6 h-6 flex items-center justify-center mx-auto rounded-full text-[10px] cursor-pointer",
                                    !isCurrentMonth && "text-[#d0d0d0]",
                                    isCurrentMonth && !isToday && "text-[#37352f] hover:bg-[#efefef]",
                                    isToday && "bg-[#eb5757] text-white font-semibold"
                                )}
                            >
                                {format(day, 'd')}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Navigation */}
            <div className="px-2 mb-4 space-y-0.5">
                <div className="flex items-center gap-2 px-2 py-1 text-[var(--fg-secondary)] hover:bg-[var(--bg-hover)] rounded cursor-pointer">
                    <Calendar className="w-4 h-4" />
                    <span>スケジュール</span>
                </div>
                <div className="flex items-center gap-2 px-2 py-1 text-[var(--fg-secondary)] bg-[var(--bg-hover)] rounded cursor-pointer relative">
                    <Search className="w-4 h-4" />
                    <span>ユーザーを検索</span>
                </div>
            </div>

            <div className="flex-1 overflow-y-auto px-2 custom-scrollbar">
                <div className="mb-1 px-2 text-[10px] text-[#9b9b9b] font-semibold uppercase tracking-wide">マイカレンダー</div>
                <div className="space-y-0.5">
                    {calendars.map(cal => (
                        <div key={cal.id} className="flex items-center gap-2 px-2 py-1 hover:bg-[#efefef] rounded cursor-pointer group">
                            <div
                                className="w-3 h-3 rounded flex items-center justify-center"
                                style={{ backgroundColor: cal.color }}
                            >
                                {cal.checked && <Check className="w-2 h-2 text-white" />}
                            </div>
                            <span className="truncate text-[11px] text-[#37352f]">{cal.name}</span>
                        </div>
                    ))}
                </div>
            </div>
        </aside>
    );
}
