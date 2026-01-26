'use client';

import { useState } from 'react';
import { Clock, Calendar as CalendarIcon, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function NewEventPage() {
    const [duration, setDuration] = useState(30);

    return (
        <div className="max-w-2xl mx-auto py-16 px-8">
            <div className="mb-8">
                <Link href="/dashboard" className="text-sm text-[var(--fg-secondary)] hover:text-[var(--fg-primary)] mb-4 inline-block">
                    ← Back to Calendar
                </Link>
                <h1 className="text-3xl font-bold mb-2">New Request</h1>
                <p className="text-[var(--fg-secondary)]">Create a link to share with others.</p>
            </div>

            <div className="space-y-8">
                {/* Title Input */}
                <div className="space-y-2">
                    <label className="text-sm font-medium text-[var(--fg-secondary)] uppercase tracking-wide">
                        Title
                    </label>
                    <input
                        type="text"
                        placeholder="e.g. Project Kickoff"
                        className="notion-input text-lg py-3 px-0 border-0 border-b border-[var(--border-primary)] rounded-none focus:ring-0 focus:border-[var(--fg-primary)] placeholder-[var(--fg-placeholder)]"
                    />
                </div>

                {/* Duration Selection */}
                <div className="space-y-3">
                    <label className="text-sm font-medium text-[var(--fg-secondary)] uppercase tracking-wide flex items-center gap-2">
                        <Clock className="w-4 h-4" /> Duration
                    </label>
                    <div className="flex gap-2">
                        {[15, 30, 60].map((m) => (
                            <button
                                key={m}
                                onClick={() => setDuration(m)}
                                className={`px-4 py-2 rounded-md text-sm font-medium border transition-colors ${duration === m
                                        ? 'bg-[var(--fg-primary)] text-[var(--bg-primary)] border-[var(--fg-primary)]'
                                        : 'bg-[var(--bg-primary)] text-[var(--fg-primary)] border-[var(--border-primary)] hover:bg-[var(--bg-hover)]'
                                    }`}
                            >
                                {m} min
                            </button>
                        ))}
                        <div className="relative flex items-center">
                            <input
                                type="number"
                                className="w-20 notion-input text-center"
                                placeholder="Custom"
                            />
                            <span className="absolute right-3 text-xs text-[var(--fg-secondary)]">min</span>
                        </div>
                    </div>
                </div>

                {/* Deadline / Range (Mock for now) */}
                <div className="space-y-3">
                    <label className="text-sm font-medium text-[var(--fg-secondary)] uppercase tracking-wide flex items-center gap-2">
                        <CalendarIcon className="w-4 h-4" /> Deadline / Range
                    </label>
                    <div className="p-4 border border-[var(--border-primary)] rounded-md text-sm text-[var(--fg-secondary)] bg-[var(--bg-secondary)] flex justify-between items-center cursor-not-allowed">
                        <span>Next 2 Weeks (Default)</span>
                        <span className="text-xs px-2 py-1 bg-[var(--bg-primary)] border border-[var(--border-primary)] rounded">Change</span>
                    </div>
                </div>

                <div className="pt-8 flex justify-end">
                    <button className="notion-btn primary px-6 py-2.5 text-base flex items-center gap-2 shadow-sm">
                        Create & Get Link
                        <ArrowRight className="w-4 h-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
