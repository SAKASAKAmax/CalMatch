/**
 * イベント詳細ページ（共有リンク先）
 * 
 * フロー:
 * 1. URLからイベントIDを取得
 * 2. ゲストの場合、名前入力モーダルを表示
 * 3. 名前入力後、カレンダーで空き日程を登録
 * 4. 全参加者の空き日程を重ねて表示
 */
'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import WeekCalendar from '@/components/WeekCalendar';
import { Schedule, Availability, User, GuestUser } from '@/types';

const SCHEDULES_STORAGE_KEY = 'calmatch_schedules';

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
  const router = useRouter();
  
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

  // 初期読み込み
  useEffect(() => {
    // スケジュール読み込み
    const storedSchedules = localStorage.getItem(SCHEDULES_STORAGE_KEY);
    if (storedSchedules) {
      const schedules: Schedule[] = JSON.parse(storedSchedules).map((s: Schedule) => ({
        ...s,
        createdAt: new Date(s.createdAt),
        deadline: s.deadline ? new Date(s.deadline) : undefined,
      }));
      const found = schedules.find(s => s.id === scheduleId);
      if (found) {
        setSchedule(found);
      } else {
        setNotFound(true);
        setIsLoading(false);
        return;
      }
    } else {
      setNotFound(true);
      setIsLoading(false);
      return;
    }

    // オーナーかどうか確認
    const ownerInfo = localStorage.getItem(`calmatch_owner_${scheduleId}`);
    if (ownerInfo) {
      const owner = JSON.parse(ownerInfo);
      setCurrentUser({
        id: owner.oderId || owner.ownerId,
        displayName: owner.ownerName,
        color: owner.color,
      });
    } else {
      // ゲストとして参加済みか確認
      const guestInfo = localStorage.getItem(`calmatch_guest_${scheduleId}`);
      if (guestInfo) {
        const guest = JSON.parse(guestInfo);
        setCurrentUser({
          id: guest.id,
          displayName: guest.displayName,
          color: guest.color,
        });
      } else {
        // 新規ゲスト → 名前入力モーダルを表示
        setShowNameModal(true);
      }
    }

    // 参加者リストを読み込み
    loadParticipants();
    
    // 空き日程を読み込み
    loadAvailabilities();

    setIsLoading(false);
  }, [scheduleId]);

  // 参加者リストを読み込み
  const loadParticipants = useCallback(() => {
    const participantsData = localStorage.getItem(`calmatch_participants_${scheduleId}`);
    if (participantsData) {
      setParticipants(JSON.parse(participantsData));
    }
  }, [scheduleId]);

  // 空き日程を読み込み
  const loadAvailabilities = useCallback(() => {
    const availabilitiesData = localStorage.getItem(`calmatch_availabilities_${scheduleId}`);
    if (availabilitiesData) {
      const parsed = JSON.parse(availabilitiesData);
      const rehydrated = parsed.map((av: Availability) => ({
        ...av,
        startAt: new Date(av.startAt),
        endAt: new Date(av.endAt),
      }));
      setAvailabilities(rehydrated);
    }
  }, [scheduleId]);

  // 参加者リストを保存
  const saveParticipants = useCallback((newParticipants: User[]) => {
    localStorage.setItem(`calmatch_participants_${scheduleId}`, JSON.stringify(newParticipants));
    setParticipants(newParticipants);
  }, [scheduleId]);

  // 空き日程を保存
  const saveAvailabilities = useCallback((newAvailabilities: Availability[]) => {
    localStorage.setItem(`calmatch_availabilities_${scheduleId}`, JSON.stringify(newAvailabilities));
    setAvailabilities(newAvailabilities);
  }, [scheduleId]);

  // ゲスト名入力完了
  const handleGuestNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim()) return;

    const newGuest: User = {
      id: generateId(),
      displayName: guestName.trim(),
      color: generateColor(),
    };

    // ゲスト情報を保存
    localStorage.setItem(`calmatch_guest_${scheduleId}`, JSON.stringify(newGuest));
    setCurrentUser(newGuest);

    // 参加者リストに追加
    const updatedParticipants = [...participants, newGuest];
    saveParticipants(updatedParticipants);

    setShowNameModal(false);
  };

  // 空き日程追加
  const handleAddAvailability = useCallback((availability: Availability) => {
    const newAvailability = {
      ...availability,
      scheduleId,
    };
    const updated = [...availabilities, newAvailability];
    saveAvailabilities(updated);
  }, [availabilities, scheduleId, saveAvailabilities]);

  // 空き日程更新
  const handleUpdateAvailability = useCallback((id: string, updates: Partial<Availability>) => {
    const updated = availabilities.map(av => 
      av.id === id ? { ...av, ...updates } : av
    );
    saveAvailabilities(updated);
  }, [availabilities, saveAvailabilities]);

  // 空き日程削除
  const handleDeleteAvailability = useCallback((id: string) => {
    const updated = availabilities.filter(av => av.id !== id);
    saveAvailabilities(updated);
  }, [availabilities, saveAvailabilities]);

  // 共有リンクをコピー
  const handleCopyLink = () => {
    const url = window.location.href;
    navigator.clipboard.writeText(url).then(() => {
      alert('リンクをコピーしました！');
    });
  };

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

  // 現在のユーザーを含めた全参加者リスト
  const allUsers = currentUser 
    ? participants.some(p => p.id === currentUser.id) 
      ? participants 
      : [...participants, currentUser]
    : participants;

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
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-md transition-colors"
              >
                参加する
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ヘッダー */}
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-gray-800">
              {schedule?.title}
            </h1>
            <p className="text-sm text-gray-500">
              作成者: {schedule?.ownerName} | 参加者: {allUsers.length}人
            </p>
          </div>
          <div className="flex items-center gap-2">
            {currentUser && (
              <span className="text-sm text-gray-600">
                👤 {currentUser.displayName}
              </span>
            )}
            <button
              onClick={handleCopyLink}
              className="px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
            >
              🔗 リンクをコピー
            </button>
          </div>
        </div>
      </div>

      {/* カレンダー */}
      {currentUser && (
        <div className="flex-1">
          <WeekCalendar
            users={allUsers}
            availabilities={availabilities}
            currentUser={currentUser}
            onAddAvailability={handleAddAvailability}
            onUpdateAvailability={handleUpdateAvailability}
            onDeleteAvailability={handleDeleteAvailability}
          />
        </div>
      )}
    </div>
  );
}
