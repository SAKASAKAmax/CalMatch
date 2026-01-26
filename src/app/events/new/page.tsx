'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Calendar as CalendarIcon } from 'lucide-react';
import Link from 'next/link';

export default function NewEventPage() {
    const router = useRouter();
    const [title, setTitle] = useState('');
    const [duration, setDuration] = useState(60);
    const [maxParticipants, setMaxParticipants] = useState(10);
    const [deadline, setDeadline] = useState(30);

    const handleCreate = () => {
        if (!title.trim()) {
            alert('タイトルを入力してください');
            return;
        }
        
        // Generate a simple ID (in production, this would be done server-side)
        const eventId = Math.random().toString(36).substring(7);
        
        // Store event data in localStorage (temporary solution)
        const eventData = {
            id: eventId,
            title,
            duration,
            maxParticipants,
            deadline,
            createdAt: new Date().toISOString(),
            participants: []
        };
        
        localStorage.setItem(`event_${eventId}`, JSON.stringify(eventData));
        
        // Navigate to event page
        router.push(`/events/${eventId}`);
    };

    return (
        <div className="min-h-screen bg-[var(--color-surface)]">
            <div className="max-w-2xl mx-auto px-6 py-12">
                <Link href="/" className="inline-flex items-center gap-2 text-[var(--color-text-secondary)] hover:text-[var(--color-text-primary)] mb-8 transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                    <span className="text-sm font-medium">戻る</span>
                </Link>
                
                <div className="bg-white rounded-2xl shadow-md border border-[var(--color-border)] p-8">
                    <h1 className="text-3xl font-bold mb-2">新しいイベント</h1>
                    <p className="text-[var(--color-text-secondary)] mb-8">参加者の予定を調整するイベントを作成します</p>

                    <div className="space-y-6">
                        {/* Title */}
                        <div>
                            <label className="block text-sm font-semibold mb-2.5">
                                イベント名
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="例: チーム定例ミーティング"
                                className="w-full px-4 py-3 border border-[var(--color-border)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent transition-all text-base"
                            />
                        </div>

                        {/* Duration */}
                        <div>
                            <label className="block text-sm font-semibold mb-2.5">
                                予定時間
                            </label>
                            <div className="grid grid-cols-4 gap-3">
                                {[30, 60, 90, 120].map((d) => (
                                    <button
                                        key={d}
                                        onClick={() => setDuration(d)}
                                        className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                                            duration === d
                                                ? 'bg-[var(--color-primary)] text-white shadow-md scale-105'
                                                : 'bg-white border-2 border-[var(--color-border)] hover:border-[var(--color-primary)] hover:bg-[#e8f5fe]'
                                        }`}
                                    >
                                        {d}分
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Max Participants */}
                        <div>
                            <label className="block text-sm font-semibold mb-2.5">
                                最大参加人数
                            </label>
                            <input
                                type="number"
                                value={maxParticipants}
                                onChange={(e) => setMaxParticipants(Number(e.target.value))}
                                min="2"
                                max="50"
                                className="w-full px-4 py-3 border border-[var(--color-border)] rounded-xl focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] focus:border-transparent transition-all text-base"
                            />
                        </div>

                        {/* Deadline */}
                        <div>
                            <label className="block text-sm font-semibold mb-2.5">
                                回答期限
                            </label>
                            <div className="grid grid-cols-3 gap-3">
                                {[7, 14, 30].map((d) => (
                                    <button
                                        key={d}
                                        onClick={() => setDeadline(d)}
                                        className={`px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                                            deadline === d
                                                ? 'bg-[var(--color-primary)] text-white shadow-md scale-105'
                                                : 'bg-white border-2 border-[var(--color-border)] hover:border-[var(--color-primary)] hover:bg-[#e8f5fe]'
                                        }`}
                                    >
                                        {d}日後
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-[var(--color-border)]">
                        <button
                            onClick={handleCreate}
                            className="w-full bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold px-6 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all text-base flex items-center justify-center gap-2 group"
                        >
                            <CalendarIcon className="w-5 h-5 group-hover:scale-110 transition-transform" />
                            イベントを作成
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
