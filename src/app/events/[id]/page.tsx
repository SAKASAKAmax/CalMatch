'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import WeekView from '@/components/Calendar/WeekView';
import { Copy, Users, Calendar } from 'lucide-react';

export default function EventPage() {
    const params = useParams();
    const [eventData, setEventData] = useState<any>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const id = params.id as string;
        const data = localStorage.getItem(`event_${id}`);
        if (data) {
            setEventData(JSON.parse(data));
        }
    }, [params.id]);

    const copyLink = () => {
        const url = window.location.href;
        navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    if (!eventData) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-[#fafafa]">
                <p className="text-[#9b9b9b]">読み込み中...</p>
            </div>
        );
    }

    return (
        <div className="h-screen flex flex-col bg-[var(--color-surface)]">
            {/* Header */}
            <header className="bg-white border-b border-[var(--color-border)] px-6 py-4 flex-shrink-0 shadow-sm">
                <div className="max-w-7xl mx-auto flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <div className="w-10 h-10 bg-gradient-to-br from-[#1d9bf0] to-[#0f7dc4] rounded-xl flex items-center justify-center">
                            <Calendar className="w-5 h-5 text-white" strokeWidth={2.5} />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold">{eventData.title}</h1>
                            <div className="flex items-center gap-3 text-sm text-[var(--color-text-secondary)] mt-0.5">
                                <span className="inline-flex items-center gap-1">
                                    <Users className="w-3.5 h-3.5" />
                                    {eventData.participants.length} / {eventData.maxParticipants}人
                                </span>
                                <span>•</span>
                                <span>{eventData.duration}分</span>
                            </div>
                        </div>
                    </div>
                    <button
                        onClick={copyLink}
                        className="flex items-center gap-2 px-5 py-2.5 bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white rounded-xl transition-all text-sm font-semibold shadow-md hover:shadow-lg"
                    >
                        <Copy className="w-4 h-4" />
                        {copied ? 'コピー完了' : 'リンクをコピー'}
                    </button>
                </div>
            </header>

            {/* Calendar */}
            <div className="flex-1 overflow-hidden">
                <WeekView eventId={params.id as string} />
            </div>
        </div>
    );
}