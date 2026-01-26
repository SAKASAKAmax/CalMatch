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
        <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-8">
            <div className="w-full max-w-2xl bg-white rounded-lg border border-[#e0e0e0] p-8">
                <Link href="/" className="text-sm text-[#9b9b9b] hover:text-[#37352f] mb-6 inline-flex items-center gap-2">
                    <ArrowLeft className="w-4 h-4" />
                    トップに戻る
                </Link>
                
                <h1 className="text-3xl font-bold mb-2 text-[#37352f] mt-4">新しいイベントを作成</h1>
                <p className="text-[#9b9b9b] mb-8">日程調整用のリンクを生成します。</p>

                <div className="space-y-6">
                    {/* Title */}
                    <div>
                        <label className="block text-sm font-semibold text-[#37352f] mb-2">
                            タイトル <span className="text-[#eb5757]">*</span>
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="例: プロジェクトキックオフミーティング"
                            className="w-full px-4 py-3 border border-[#e0e0e0] rounded-lg focus:outline-none focus:border-[#37352f] text-[#37352f]"
                        />
                    </div>

                    {/* Duration */}
                    <div>
                        <label className="block text-sm font-semibold text-[#37352f] mb-2">
                            予定時間 (分)
                        </label>
                        <div className="flex gap-2">
                            {[30, 60, 90, 120].map((d) => (
                                <button
                                    key={d}
                                    onClick={() => setDuration(d)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                        duration === d
                                            ? 'bg-[#37352f] text-white'
                                            : 'bg-white border border-[#e0e0e0] text-[#37352f] hover:bg-[#fafafa]'
                                    }`}
                                >
                                    {d}分
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Max Participants */}
                    <div>
                        <label className="block text-sm font-semibold text-[#37352f] mb-2">
                            最大参加人数
                        </label>
                        <input
                            type="number"
                            value={maxParticipants}
                            onChange={(e) => setMaxParticipants(Number(e.target.value))}
                            min="2"
                            max="50"
                            className="w-32 px-4 py-2 border border-[#e0e0e0] rounded-lg focus:outline-none focus:border-[#37352f] text-[#37352f]"
                        />
                    </div>

                    {/* Deadline */}
                    <div>
                        <label className="block text-sm font-semibold text-[#37352f] mb-2">
                            回答期限 (日)
                        </label>
                        <div className="flex gap-2">
                            {[7, 14, 30].map((d) => (
                                <button
                                    key={d}
                                    onClick={() => setDeadline(d)}
                                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                                        deadline === d
                                            ? 'bg-[#37352f] text-white'
                                            : 'bg-white border border-[#e0e0e0] text-[#37352f] hover:bg-[#fafafa]'
                                    }`}
                                >
                                    {d}日
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="mt-8 flex justify-end">
                    <button
                        onClick={handleCreate}
                        className="bg-[#37352f] text-white font-semibold px-8 py-3 rounded-lg hover:bg-[#2f2d29] transition-colors flex items-center gap-2"
                    >
                        <CalendarIcon className="w-5 h-5" />
                        リンクを生成
                    </button>
                </div>
            </div>
        </div>
    );
}
