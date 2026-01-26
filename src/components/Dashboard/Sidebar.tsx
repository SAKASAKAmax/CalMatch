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
        <aside className="border-r border-[var(--border-primary)] bg-[var(--bg-secondary)] h-screen flex flex-col w-[240px] flex-shrink-0 text-[13px]">
            {/* Window Controls Placeholder (Mac style) */}
            <div className="h-10 flex items-center px-4 gap-2 opacity-0 hover:opacity-100 transition-opacity">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                <div className="w-3 h-3 rounded-full bg-green-400"></div>
            </div>

            <div className="px-3 pb-2 flex justify-between items-center text-[var(--fg-secondary)]">
                <div className="flex gap-2">
                    <button className="hover:bg-[var(--bg-hover)] p-1 rounded"><ChevronLeft className="w-4 h-4" onClick={prevMonth} /></button>
                    <button className="hover:bg-[var(--bg-hover)] p-1 rounded"><ChevronRight className="w-4 h-4" onClick={nextMonth} /></button>
                </div>
            </div>

            {/* Mini Calendar */}
            <div className="px-4 mb-6">
                <div className="mb-2 font-medium pl-1 text-[var(--fg-primary)]">
                    {format(currentMonth, 'yyyy年 M月')}
                </div>
                <div className="grid grid-cols-7 text-center mb-1">
                    {['日', '月', '火', '水', '木', '金', '土'].map(d => (
                        <div key={d} className="text-[10px] text-[var(--fg-secondary)]">{d}</div>
                    ))}
                </div>
                <div className="grid grid-cols-7 text-center gap-y-1">
                    {miniCalendarDays.map((day, i) => {
                        const isCurrentMonth = isSameMonth(day, monthStart);
                        const isToday = isSameDay(day, new Date());
                        return (
                            <div
                                key={i}
                                className={clsx(
                                    "w-6 h-6 flex items-center justify-center mx-auto rounded-full text-xs cursor-pointer hover:bg-[var(--bg-hover)]",
                                    !isCurrentMonth && "text-[var(--fg-placeholder)]",
                                    isToday && "bg-[var(--accent-red)] text-white hover:bg-[var(--accent-red)]"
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
                <div className="mb-2 px-2 text-[11px] text-[var(--fg-secondary)]">sakasakamax2525@gmail.com</div>
                <div className="space-y-0.5">
                    {calendars.map(cal => (
                        <div key={cal.id} className="flex items-center gap-2 px-2 py-1 hover:bg-[var(--bg-hover)] rounded cursor-pointer group">
                            <div
                                className="w-3 h-3 rounded-[3px] flex items-center justify-center border border-transparent"
                                style={{ backgroundColor: cal.color }}
                            >
                                <Check className="w-2.5 h-2.5 text-white" />
                            </div>
                            <span className="truncate text-[var(--fg-primary)]">{cal.name}</span>
                        </div>
                    ))}
                    {/* Mocked other items */}
                    <div className="flex items-center gap-2 px-2 py-1 hover:bg-[var(--bg-hover)] rounded cursor-pointer opacity-50">
                        <div className="w-3 h-3 rounded-[3px] border border-[var(--fg-secondary)]"></div>
                        <span className="truncate">ゴミ出しカレンダー</span>
                    </div>
                </div>

                <div className="mt-6 mb-2 px-2 text-[11px] text-[var(--fg-secondary)]">yuki.sakamoto@catenas.co.jp</div>
                <div className="space-y-0.5">
                    <div className="flex items-center gap-2 px-2 py-1 hover:bg-[var(--bg-hover)] rounded cursor-pointer">
                        <div className="w-3 h-3 rounded-[3px] bg-[var(--color-blue)] flex items-center justify-center"><Check className="w-2.5 h-2.5 text-white" /></div>
                        <span className="truncate">yuki.sakamoto@catenas.c...</span>
                    </div>
                </div>

                <div className="mt-4 px-2 py-1 text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] cursor-pointer flex items-center gap-2">
                    <Plus className="w-3 h-3" />
                    <span>カレンダーアカウントを追加</span>
                </div>
            </div>

            {/* Notion style bottom links */}
            <div className="p-3 border-t border-[var(--border-secondary)]">
                <div className="text-[11px] text-[var(--fg-secondary)] mb-2">サカモトッゥー's Notion</div>
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[var(--fg-primary)] hover:bg-[var(--bg-hover)] p-1 rounded cursor-pointer">
                        <div className="w-4 h-4 bg-orange-200 rounded text-[8px] flex items-center justify-center">T</div>
                        <span className="truncate">Task_</span>
                    </div>
                </div>
            </div>
        </aside>
    );
}
