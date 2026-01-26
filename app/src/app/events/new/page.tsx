/**
 * 新規イベント作成ページ
 * 
 * フロー:
 * 1. イベント名・説明を入力
 * 2. 作成者名を入力
 * 3. 「作成」ボタンで調整を作成
 * 4. 作成後、イベント詳細ページへ遷移
 */
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { Schedule } from '@/types';

// ランダムID生成
const generateId = () => Math.random().toString(36).substring(2, 15);

// ランダムカラー生成
const generateColor = () => {
  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'];
  return colors[Math.floor(Math.random() * colors.length)];
};

// 時間選択肢
const DURATION_OPTIONS = [
  { value: 15, label: '15分' },
  { value: 30, label: '30分' },
  { value: 45, label: '45分' },
  { value: 60, label: '1時間' },
  { value: 90, label: '1時間30分' },
  { value: 120, label: '2時間' },
  { value: 180, label: '3時間' },
];

export default function NewEventPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [duration, setDuration] = useState<number>(60); // デフォルト1時間
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasInitialized, setHasInitialized] = useState(false);

  // ログインユーザーの表示名を初回のみ自動入力
  useEffect(() => {
    if (!hasInitialized && session) {
      // ローカルに保存されたカスタム表示名があればそれを使う
      const savedDisplayName = localStorage.getItem('calmatch_display_name');
      if (savedDisplayName) {
        setOwnerName(savedDisplayName);
      } else if (session.user?.name) {
        setOwnerName(session.user.name);
      }
      setHasInitialized(true);
    }
  }, [session, hasInitialized]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !ownerName.trim()) {
      alert('イベント名と作成者名は必須です');
      return;
    }

    setIsSubmitting(true);

    try {
      // 新しいスケジュールを作成
      const ownerId = generateId();
      const newSchedule: Schedule = {
        id: generateId(),
        title: title.trim(),
        description: description.trim() || undefined,
        ownerId,
        ownerName: ownerName.trim(),
        ownerEmail: session?.user?.email || undefined, // ログインユーザーのメールを保存
        duration, // 日程調整の長さ
        createdAt: new Date(),
      };

      // APIでサーバーに保存
      const response = await fetch('/api/schedules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSchedule),
      });

      if (!response.ok) {
        throw new Error('スケジュール作成に失敗しました');
      }

      // オーナー情報をローカルに保存（このブラウザで作成したことを記録）
      const ownerInfo = {
        id: ownerId,
        displayName: newSchedule.ownerName,
        color: generateColor(),
        scheduleId: newSchedule.id,
        email: session?.user?.email || undefined, // ログインユーザーのメール
      };
      localStorage.setItem(`calmatch_user_${newSchedule.id}`, JSON.stringify(ownerInfo));

      // オーナーを参加者としてサーバーに登録
      await fetch(`/api/schedules/${newSchedule.id}/participants`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ownerInfo),
      });

      // イベント詳細ページへ遷移
      router.push(`/events/${newSchedule.id}`);
    } catch (error) {
      console.error('イベント作成エラー:', error);
      alert('イベントの作成に失敗しました');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-md mx-auto">
        <div className="bg-white rounded-lg shadow-md p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">
            📅 新しい日程調整を作成
          </h1>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* イベント名 */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
                イベント名 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="例: チームランチ、プロジェクト打ち合わせ"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                maxLength={100}
              />
            </div>

            {/* 説明（任意） */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
                説明（任意）
              </label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="イベントの詳細や注意事項など"
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                maxLength={500}
              />
            </div>

            {/* 日程調整の長さ */}
            <div>
              <label htmlFor="duration" className="block text-sm font-medium text-gray-700 mb-1">
                日程調整の長さ <span className="text-red-500">*</span>
              </label>
              <select
                id="duration"
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
              >
                {DURATION_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-gray-500">
                この長さで全員が空いている時間帯を探します
              </p>
            </div>

            {/* 作成者名 */}
            <div>
              <label htmlFor="ownerName" className="block text-sm font-medium text-gray-700 mb-1">
                あなたの名前 <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="ownerName"
                value={ownerName}
                onChange={(e) => setOwnerName(e.target.value)}
                placeholder="例: 田中太郎"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                maxLength={50}
              />
              <p className="mt-1 text-xs text-gray-500">
                参加者に表示される名前です
              </p>
            </div>

            {/* 作成ボタン */}
            <button
              type="submit"
              disabled={isSubmitting || !title.trim() || !ownerName.trim()}
              className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-md transition-colors"
            >
              {isSubmitting ? '作成中...' : '日程調整を作成'}
            </button>
          </form>

          {/* 戻るリンク */}
          <div className="mt-6 text-center">
            <a href="/" className="text-sm text-gray-500 hover:text-gray-700">
              ← トップに戻る
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
