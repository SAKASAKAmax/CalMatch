'use client';

import WeekView from "@/components/Calendar/WeekView";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

export default function DashboardPage() {
    return (
        <div className="h-screen flex flex-col">
            {/* Top Bar */}
            <header className="flex items-center justify-between px-6 py-3 border-b border-[var(--border-primary)] bg-[var(--bg-primary)] flex-shrink-0">
                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-1">
                        <button className="p-1 hover:bg-[var(--bg-hover)] rounded-md text-[var(--fg-secondary)]">
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button className="p-1 hover:bg-[var(--bg-hover)] rounded-md text-[var(--fg-secondary)]">
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                    <h2 className="text-lg font-semibold text-[var(--fg-primary)]">January 2026</h2>
                    <button className="text-sm px-3 py-1 border border-[var(--border-primary)] rounded hover:bg-[var(--bg-hover)] transition-colors">
                        Today
                    </button>
                </div>

                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Search className="w-4 h-4 absolute left-2 top-1/2 -translate-y-1/2 text-[var(--fg-secondary)]" />
                        <input
                            type="text"
                            placeholder="Search events"
                            className="pl-8 pr-4 py-1.5 bg-[var(--bg-secondary)] rounded text-sm w-64 focus:outline-none focus:ring-1 focus:ring-[var(--accent-blue)]"
                        />
                    </div>

                    <button className="notion-btn primary">
                        Share Availability
                    </button>
                </div>
            </header>

            {/* Calendar Content */}
            <div className="flex-1 overflow-hidden relative">
                <WeekView />
            </div>
        </div>
    );
}
