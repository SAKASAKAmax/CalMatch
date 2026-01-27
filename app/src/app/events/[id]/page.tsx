/**
 * イベント詳細ページ（共有リンク先）
 * 
 * フロー:
 * 1. URLからイベントIDを取得
 * 2. サーバーからスケジュール情報を取得
 * 3. ゲストの場合、名前入力モーダルを表示
 * 4. 名前入力後、カレンダーで空き日程を登録
 * 5. 全参加者の空き日程を重ねて表示
 */
'use client';

import { useState, useEffect, useCallback, use, useMemo } from 'react';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import WeekCalendar from '@/components/WeekCalendar';
import CalendarSidebar from '@/components/CalendarSidebar';
import MatchingSlotsDisplay from '@/components/MatchingSlotsDisplay';
import MatchingSlotsModal from '@/components/MatchingSlotsModal';
import ConfirmScheduleModal from '@/components/ConfirmScheduleModal';
import { Schedule, Availability, User, ConfirmedSlot } from '@/types';

// ランダムID生成
const generateId = () => Math.random().toString(36).substring(2, 15);

// ランダムカラー生成
const generateColor = () => {
  const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4', '#14B8A6'];
  return colors[Math.floor(Math.random() * colors.length)];
};

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EventPage({ params }: PageProps) {
  const { id: scheduleId } = use(params);
  const { data: session } = useSession();
  
  const [schedule, setSchedule] = useState<Schedule | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  
  // 現在のユーザー情報（オーナーまたはゲスト）
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showNameModal, setShowNameModal] = useState(false);
  const [guestName, setGuestName] = useState('');
  
  // 参加者リスト
  const [participants, setParticipants] = useState<User[]>([]);
  
  // 空き日程
  const [availabilities, setAvailabilities] = useState<Availability[]>([]);

  // 表示するユーザーのID（Set）
  const [visibleUserIds, setVisibleUserIds] = useState<Set<string>>(new Set());
  const [hasInitializedName, setHasInitializedName] = useState(false);
  
  // Googleカレンダー再取得用のキー
  const [calendarRefreshKey, setCalendarRefreshKey] = useState(0);
  
  // 提出状態管理
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showSubmitSuccess, setShowSubmitSuccess] = useState(false);
  
  // マッチング結果ポップアップ
  const [showMatchingModal, setShowMatchingModal] = useState(false);
  
  // 日程確定モーダル
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  // ログインユーザーの表示名を初回のみ自動入力
  useEffect(() => {
    if (!hasInitializedName && session) {
      // ローカルに保存されたカスタム表示名があればそれを使う
      const savedDisplayName = localStorage.getItem('calmatch_display_name');
      if (savedDisplayName) {
        setGuestName(savedDisplayName);
      } else if (session.user?.name) {
        setGuestName(session.user.name);
      }
      setHasInitializedName(true);
    }
  }, [session, hasInitializedName]);

  // 初期読み込み
  useEffect(() => {
    const loadData = async () => {
      try {
        // サーバーからスケジュール読み込み
        const scheduleRes = await fetch(`/api/schedules/${scheduleId}`);
        if (!scheduleRes.ok) {
          setNotFound(true);
          setIsLoading(false);
          return;
        }
        const scheduleData = await scheduleRes.json();
        setSchedule({
          ...scheduleData,
          createdAt: new Date(scheduleData.createdAt),
          deadline: scheduleData.deadline ? new Date(scheduleData.deadline) : undefined,
        });

        // 参加者リストを読み込み
        const participantsRes = await fetch(`/api/schedules/${scheduleId}/participants`);
        if (participantsRes.ok) {
          const participantsData = await participantsRes.json();
          setParticipants(participantsData);
        }

        // 空き日程を読み込み
        const availabilitiesRes = await fetch(`/api/schedules/${scheduleId}/availabilities`);
        if (availabilitiesRes.ok) {
          const availabilitiesData = await availabilitiesRes.json();
          const rehydrated = availabilitiesData.map((av: Availability) => ({
            ...av,
            startAt: new Date(av.startAt),
            endAt: new Date(av.endAt),
          }));
          setAvailabilities(rehydrated);
        }

        // ローカルストレージからユーザー情報を確認
        const userInfo = localStorage.getItem(`calmatch_user_${scheduleId}`);
        if (userInfo) {
          const user = JSON.parse(userInfo);
          setCurrentUser({
            id: user.id,
            displayName: user.displayName,
            color: user.color,
          });
        } else {
          // 新規ユーザー → 名前入力モーダルを表示
          setShowNameModal(true);
        }

        setIsLoading(false);
      } catch (error) {
        console.error('データ読み込みエラー:', error);
        setNotFound(true);
        setIsLoading(false);
      }
    };

    loadData();
  }, [scheduleId]);

  // 参加者が変わったら全員を表示状態にする
  useEffect(() => {
    if (participants.length > 0 || currentUser) {
      const allIds = new Set<string>();
      participants.forEach(p => allIds.add(p.id));
      if (currentUser) allIds.add(currentUser.id);
      setVisibleUserIds(allIds);
    }
  }, [participants, currentUser]);

  // ユーザーの表示/非表示を切り替え
  const handleToggleUser = useCallback((userId: string) => {
    setVisibleUserIds(prev => {
      const next = new Set(prev);
      if (next.has(userId)) {
        next.delete(userId);
      } else {
        next.add(userId);
      }
      return next;
    });
  }, []);

  // Googleカレンダーの選択が変わったらリフレッシュ
  const handleGoogleCalendarChange = useCallback(() => {
    setCalendarRefreshKey(prev => prev + 1);
  }, []);

  // ゲスト名入力完了
  const handleGuestNameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;

    const newGuest = {
      id: generateId(),
      displayName: guestName.trim(),
      color: generateColor(),
      email: session?.user?.email || undefined, // ログインユーザーのメール
    };

    // ローカルに保存
    localStorage.setItem(`calmatch_user_${scheduleId}`, JSON.stringify(newGuest));
    setCurrentUser(newGuest);

    // サーバーに参加者を追加
    await fetch(`/api/schedules/${scheduleId}/participants`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newGuest),
    });

    // 参加者リストを更新
    setParticipants(prev => [...prev, newGuest]);
    setShowNameModal(false);
  };

  // 隣接するブロックを結合する関数
  const mergeAdjacentBlocks = useCallback((
    blocks: Availability[],
    newBlock: Availability
  ): { merged: Availability; toDelete: string[] } => {
    // 同じユーザー・同じ日のブロックを取得
    const sameUserSameDayBlocks = blocks.filter(b => 
      b.userId === newBlock.userId &&
      b.startAt.toDateString() === newBlock.startAt.toDateString()
    );

    let mergedStart = newBlock.startAt;
    let mergedEnd = newBlock.endAt;
    const toDelete: string[] = [];

    for (const block of sameUserSameDayBlocks) {
      // 隣接チェック（5分以内の差を許容）
      const tolerance = 5 * 60 * 1000; // 5分

      // 新ブロックの終了 ≈ 既存ブロックの開始（連続している）
      if (Math.abs(mergedEnd.getTime() - block.startAt.getTime()) <= tolerance) {
        mergedEnd = block.endAt > mergedEnd ? block.endAt : mergedEnd;
        toDelete.push(block.id);
      }
      // 新ブロックの開始 ≈ 既存ブロックの終了（連続している）
      else if (Math.abs(block.endAt.getTime() - mergedStart.getTime()) <= tolerance) {
        mergedStart = block.startAt < mergedStart ? block.startAt : mergedStart;
        toDelete.push(block.id);
      }
      // 完全に重なっている場合
      else if (
        (block.startAt <= mergedStart && block.endAt >= mergedEnd) ||
        (mergedStart <= block.startAt && mergedEnd >= block.endAt) ||
        (block.startAt < mergedEnd && block.endAt > mergedStart)
      ) {
        mergedStart = block.startAt < mergedStart ? block.startAt : mergedStart;
        mergedEnd = block.endAt > mergedEnd ? block.endAt : mergedEnd;
        toDelete.push(block.id);
      }
    }

    return {
      merged: { ...newBlock, startAt: mergedStart, endAt: mergedEnd },
      toDelete,
    };
  }, []);

  // 空き日程追加（自動結合機能付き）
  const handleAddAvailability = useCallback(async (availability: Availability) => {
    // 隣接ブロックをチェック
    const { merged, toDelete } = mergeAdjacentBlocks(availabilities, availability);

    const newAvailability = {
      ...merged,
      scheduleId,
    };

    // 結合されたブロックをサーバーから削除
    for (const id of toDelete) {
      await fetch(`/api/schedules/${scheduleId}/availabilities`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ availabilityId: id }),
      });
    }

    // 新しい（または結合した）ブロックをサーバーに保存
    await fetch(`/api/schedules/${scheduleId}/availabilities`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newAvailability),
    });

    // ローカル状態を更新
    setAvailabilities(prev => [
      ...prev.filter(av => !toDelete.includes(av.id)),
      newAvailability,
    ]);
    
    // 変更があったら未提出状態に戻す
    setHasSubmitted(false);
  }, [scheduleId, availabilities, mergeAdjacentBlocks]);

  // 空き日程更新
  const handleUpdateAvailability = useCallback(async (id: string, updates: Partial<Availability>) => {
    // サーバーに保存
    await fetch(`/api/schedules/${scheduleId}/availabilities`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ availabilityId: id, updates }),
    });

    setAvailabilities(prev => 
      prev.map(av => av.id === id ? { ...av, ...updates } : av)
    );
  }, [scheduleId]);

  // 空き日程削除
  const handleDeleteAvailability = useCallback(async (id: string) => {
    // サーバーから削除
    await fetch(`/api/schedules/${scheduleId}/availabilities`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ availabilityId: id }),
    });

    setAvailabilities(prev => prev.filter(av => av.id !== id));
    
    // 変更があったら未提出状態に戻す
    setHasSubmitted(false);
  }, [scheduleId]);

  // 共有リンクをコピー
  const handleCopyLink = useCallback(() => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      alert('リンクをコピーしました！');
    });
  }, []);

  // 回答を提出
  const handleSubmit = useCallback(() => {
    setHasSubmitted(true);
    setShowSubmitSuccess(true);
    // 3秒後に成功メッセージを非表示
    setTimeout(() => {
      setShowSubmitSuccess(false);
    }, 3000);
  }, []);

  // 現在のユーザーの空き時間数
  const myAvailabilityCount = useMemo(() => {
    if (!currentUser) return 0;
    return availabilities.filter(av => av.userId === currentUser.id).length;
  }, [availabilities, currentUser]);

  // 作成者かどうか判定
  const isOwner = useMemo(() => {
    if (!currentUser || !schedule) return false;
    // ownerIdと一致するか、またはownerEmailと一致するか
    return currentUser.id === schedule.ownerId || 
           (session?.user?.email && session.user.email === schedule.ownerEmail);
  }, [currentUser, schedule, session]);

  // 日程確定処理
  const handleConfirmSchedule = useCallback(async (slot: ConfirmedSlot) => {
    try {
      const res = await fetch(`/api/schedules/${scheduleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: 'confirmed',
          confirmedSlot: {
            startAt: slot.startAt.toISOString(),
            endAt: slot.endAt.toISOString(),
          },
        }),
      });
      
      if (res.ok) {
        const updated = await res.json();
        setSchedule({
          ...updated,
          createdAt: new Date(updated.createdAt),
          confirmedSlot: updated.confirmedSlot ? {
            startAt: new Date(updated.confirmedSlot.startAt),
            endAt: new Date(updated.confirmedSlot.endAt),
          } : undefined,
        });
        setShowConfirmModal(false);
      }
    } catch (error) {
      console.error('確定処理エラー:', error);
      alert('確定処理に失敗しました');
    }
  }, [scheduleId]);

  // 調整中止（キャンセル）処理
  const handleCancelSchedule = useCallback(async () => {
    if (!confirm('本当に調整を中止しますか？')) return;
    
    try {
      const res = await fetch(`/api/schedules/${scheduleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'cancelled' }),
      });
      
      if (res.ok) {
        const updated = await res.json();
        setSchedule({
          ...updated,
          createdAt: new Date(updated.createdAt),
        });
        setShowConfirmModal(false);
      }
    } catch (error) {
      console.error('中止処理エラー:', error);
      alert('中止処理に失敗しました');
    }
  }, [scheduleId]);

  // 調整を再開する
  const handleReopenSchedule = useCallback(async () => {
    try {
      const res = await fetch(`/api/schedules/${scheduleId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          status: 'open',
          confirmedSlot: null,
        }),
      });
      
      if (res.ok) {
        const updated = await res.json();
        setSchedule({
          ...updated,
          createdAt: new Date(updated.createdAt),
          confirmedSlot: undefined,
        });
      }
    } catch (error) {
      console.error('再開処理エラー:', error);
      alert('再開処理に失敗しました');
    }
  }, [scheduleId]);

  // イベントを削除（作成者のみ）
  const handleDeleteSchedule = useCallback(async () => {
    if (!confirm('本当にこの日程調整を削除しますか？\nこの操作は取り消せません。')) return;
    
    try {
      const res = await fetch(`/api/schedules/${scheduleId}`, {
        method: 'DELETE',
      });
      
      if (res.ok) {
        // ローカルストレージもクリア
        localStorage.removeItem(`calmatch_user_${scheduleId}`);
        // トップページにリダイレクト
        window.location.href = '/';
      } else {
        alert('削除に失敗しました');
      }
    } catch (error) {
      console.error('削除処理エラー:', error);
      alert('削除処理に失敗しました');
    }
  }, [scheduleId]);

  // 参加者を削除（自分のみ削除可能）
  const handleDeleteParticipant = useCallback(async (userId: string) => {
    // サーバーから参加者と空き日程を削除
    await fetch(`/api/schedules/${scheduleId}/participants`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ participantId: userId }),
    });

    // ローカルの状態を更新
    setParticipants(prev => prev.filter(p => p.id !== userId));
    setAvailabilities(prev => prev.filter(av => av.userId !== userId));

    // 自分自身を削除した場合
    if (currentUser?.id === userId) {
      localStorage.removeItem(`calmatch_user_${scheduleId}`);
      setCurrentUser(null);
      setShowNameModal(true);
    }
  }, [scheduleId, currentUser]);

  // 現在のユーザーを含めた全参加者リスト
  const allUsers = useMemo(() => {
    if (!currentUser) return participants;
    return participants.some(p => p.id === currentUser.id)
      ? participants
      : [...participants, currentUser];
  }, [participants, currentUser]);

  // 表示する空き日程（非表示ユーザーを除外）
  const filteredAvailabilities = useMemo(() => {
    return availabilities.filter(av => visibleUserIds.has(av.userId));
  }, [availabilities, visibleUserIds]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-500">読み込み中...</div>
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">
            イベントが見つかりません
          </h1>
          <p className="text-gray-600 mb-6">
            このリンクは無効か、イベントが削除された可能性があります。
          </p>
          <a
            href="/"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            トップに戻る
          </a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* 名前入力モーダル */}
      {showNameModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
            <h2 className="text-xl font-bold text-gray-800 mb-2">
              📅 {schedule?.title}
            </h2>
            <p className="text-gray-600 mb-4">
              参加するには名前を入力してください
            </p>
            {schedule?.description && (
              <p className="text-sm text-gray-500 mb-4 p-3 bg-gray-100 rounded">
                {schedule.description}
              </p>
            )}
            <form onSubmit={handleGuestNameSubmit}>
              <input
                type="text"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                placeholder="あなたの名前"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 mb-4"
                autoFocus
                maxLength={50}
              />
              <button
                type="submit"
                disabled={!guestName.trim()}
                className="w-full py-2 bg-gray-900 hover:bg-gray-800 disabled:bg-gray-400 text-white rounded-md transition-colors"
              >
                参加する
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ヘッダー */}
      <div className="bg-white border-b border-gray-100 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="text-gray-400 hover:text-gray-600 transition-colors"
              title="トップに戻る"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
            </Link>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-gray-900">
                  {schedule?.title}
                </h1>
                {/* ステータスバッジ */}
                {schedule?.status === 'confirmed' && (
                  <span className="px-2 py-0.5 bg-gray-900 text-white rounded text-xs font-medium">
                    ✓ 確定済み
                  </span>
                )}
                {schedule?.status === 'cancelled' && (
                  <span className="px-2 py-0.5 bg-gray-300 text-gray-600 rounded text-xs font-medium">
                    中止
                  </span>
                )}
                {(!schedule?.status || schedule?.status === 'open') && (
                  <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs font-medium">
                    調整中
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-400">
                作成者: {schedule?.ownerName} | 参加者: {allUsers.length}人
                {schedule?.duration && (
                  <span className="ml-2 px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
                    🕐 {schedule.duration >= 60 
                      ? `${Math.floor(schedule.duration / 60)}時間${schedule.duration % 60 > 0 ? `${schedule.duration % 60}分` : ''}`
                      : `${schedule.duration}分`
                    }
                  </span>
                )}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {/* 作成者のみ：日程確定ボタン */}
            {isOwner && (!schedule?.status || schedule?.status === 'open') && allUsers.length >= 2 && (
              <button
                onClick={() => setShowConfirmModal(true)}
                className="px-3 py-1.5 text-sm bg-gray-900 hover:bg-gray-800 text-white rounded-md transition-colors flex items-center gap-1"
              >
                📌 日程を確定
              </button>
            )}
            {/* 作成者のみ：再開ボタン */}
            {isOwner && (schedule?.status === 'confirmed' || schedule?.status === 'cancelled') && (
              <button
                onClick={handleReopenSchedule}
                className="px-3 py-1.5 text-sm bg-gray-600 hover:bg-gray-700 text-white rounded-md transition-colors flex items-center gap-1"
              >
                🔄 調整を再開
              </button>
            )}
            {/* 全員の空き時間ボタン */}
            {allUsers.length >= 2 && (
              <button
                onClick={() => setShowMatchingModal(true)}
                className="px-3 py-1.5 text-sm bg-gray-700 hover:bg-gray-800 text-white rounded-md transition-colors flex items-center gap-1"
              >
                🎯 全員の空き時間
              </button>
            )}
            <button
              onClick={handleCopyLink}
              className="px-3 py-1.5 text-sm bg-gray-500 hover:bg-gray-600 text-white rounded-md transition-colors"
            >
              🔗 リンクをコピー
            </button>
            {/* 作成者のみ：削除ボタン */}
            {isOwner && (
              <button
                onClick={handleDeleteSchedule}
                className="px-3 py-1.5 text-sm bg-gray-400 hover:bg-gray-500 text-white rounded-md transition-colors"
                title="この日程調整を削除"
              >
                🗑️ 削除
              </button>
            )}
            {/* アカウント表示（右端） */}
            {currentUser && (
              <span className="text-sm text-gray-600 ml-2">
                👤 {currentUser.displayName}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* 確定済みバナー */}
      {schedule?.status === 'confirmed' && schedule?.confirmedSlot && (
        <div className="bg-gray-900 text-white px-4 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span className="text-2xl">🎉</span>
              <div>
                <p className="font-bold">日程が確定しました！</p>
                <p className="text-gray-300">
                  {new Date(schedule.confirmedSlot.startAt).toLocaleDateString('ja-JP', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    weekday: 'long',
                  })}
                  {' '}
                  {new Date(schedule.confirmedSlot.startAt).toLocaleTimeString('ja-JP', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                  {' 〜 '}
                  {new Date(schedule.confirmedSlot.endAt).toLocaleTimeString('ja-JP', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 中止バナー */}
      {schedule?.status === 'cancelled' && (
        <div className="bg-gray-500 text-white px-4 py-3">
          <div className="max-w-6xl mx-auto flex items-center gap-4">
            <span className="text-2xl">❌</span>
            <div>
              <p className="font-bold">この日程調整は中止されました</p>
              <p className="text-gray-200">作成者が調整を中止しました</p>
            </div>
          </div>
        </div>
      )}

      {/* メインコンテンツ（サイドバー + カレンダー） */}
      {currentUser && (
        <div className="flex-1 flex overflow-hidden">
          {/* サイドバー */}
          <div className="w-64 flex flex-col border-r border-gray-100 bg-white overflow-hidden">
            <div className="flex-1 overflow-y-auto">
              <CalendarSidebar
                users={allUsers}
                visibleUserIds={visibleUserIds}
                onToggleUser={handleToggleUser}
                currentUserId={currentUser.id}
                onDeleteParticipant={handleDeleteParticipant}
                onGoogleCalendarChange={handleGoogleCalendarChange}
              />
            </div>
            
            {/* マッチング結果表示 */}
            <div className="p-3 border-t border-gray-100 flex-shrink-0 overflow-y-auto max-h-80">
              <MatchingSlotsDisplay
                availabilities={availabilities}
                userIds={allUsers.map(u => u.id)}
                requiredDuration={schedule?.duration || 60}
                participantCount={allUsers.length}
                onShowDetail={() => setShowMatchingModal(true)}
              />
            </div>
          </div>

          {/* カレンダー */}
          <div className="flex-1 overflow-hidden relative">
            <WeekCalendar
              key={calendarRefreshKey}
              users={allUsers}
              availabilities={filteredAvailabilities}
              currentUser={currentUser}
              showLegend={false}
              showGoogleCalendar={true}
              onAddAvailability={handleAddAvailability}
              onUpdateAvailability={handleUpdateAvailability}
              onDeleteAvailability={handleDeleteAvailability}
            />
            
            {/* フローティング提出ボタン */}
            <div className="absolute bottom-6 right-6 flex flex-col items-end gap-3">
              {/* 成功メッセージ */}
              {showSubmitSuccess && (
                <div className="bg-gray-900 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 animate-bounce">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                  <span className="font-medium">回答を提出しました！</span>
                </div>
              )}
              
              {/* 提出ボタン */}
              {myAvailabilityCount > 0 && (
                <button
                  onClick={handleSubmit}
                  disabled={hasSubmitted}
                  className={`px-6 py-3 rounded-lg shadow-lg font-medium transition-all flex items-center gap-2 ${
                    hasSubmitted
                      ? 'bg-gray-400 text-white cursor-default'
                      : 'bg-gray-900 hover:bg-gray-800 text-white hover:scale-105'
                  }`}
                >
                  {hasSubmitted ? (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      提出済み ({myAvailabilityCount}件)
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                      </svg>
                      回答を提出 ({myAvailabilityCount}件)
                    </>
                  )}
                </button>
              )}
              
              {/* 空き時間がない場合のヒント */}
              {myAvailabilityCount === 0 && !showSubmitSuccess && (
                <div className="bg-white border border-gray-300 text-gray-600 px-4 py-2 rounded-lg shadow text-sm">
                  📌 カレンダーをドラッグして空き時間を登録してください
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* マッチング結果モーダル */}
      {showMatchingModal && (
        <MatchingSlotsModal
          availabilities={availabilities}
          userIds={allUsers.map(u => u.id)}
          requiredDuration={schedule?.duration || 60}
          participantCount={allUsers.length}
          onClose={() => setShowMatchingModal(false)}
        />
      )}

      {/* 日程確定モーダル */}
      {showConfirmModal && (
        <ConfirmScheduleModal
          availabilities={availabilities}
          userIds={allUsers.map(u => u.id)}
          requiredDuration={schedule?.duration || 60}
          participantCount={allUsers.length}
          onConfirm={handleConfirmSchedule}
          onCancel={handleCancelSchedule}
          onClose={() => setShowConfirmModal(false)}
        />
      )}
    </div>
  );
}
