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
        <div className="h-screen flex flex-col bg-white">
            {/* Header */}
            <header className="border-b border-[#e0e0e0] bg-white px-6 py-4 flex-shrink-0">
                <div className="flex items-center justify-between mb-2">
                    <h1 className="text-2xl font-bold text-[#37352f]">{eventData.title}</h1>
                    <button
                        onClick={copyLink}
                        className="flex items-center gap-2 px-4 py-2 bg-[#37352f] text-white rounded-lg hover:bg-[#2f2d29] transition-colors text-sm font-medium"
                    >
                        <Copy className="w-4 h-4" />
                        {copied ? 'コピーしました！' : 'リンクをコピー'}
                    </button>
                </div>
                <div className="flex items-center gap-4 text-sm text-[#9b9b9b]">
                    <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        <span>{eventData.duration}分</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>{eventData.participants.length} / {eventData.maxParticipants}人</span>
                    </div>
                </div>
            </header>

            {/* Calendar */}
            <div className="flex-1 overflow-hidden">
                <WeekView eventId={params.id as string} />
            </div>
        </div>
    );
}
