/**
 * CalendarSidebar - カレンダー表示設定サイドバー
 * 
 * 責務:
 * - 参加者（カレンダー）の一覧表示
 * - 表示/非表示の切り替え
 * - Googleカレンダーの表示/非表示
 */
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useSession } from 'next-auth/react';
import { User, GoogleCalendar } from '@/types';

interface CalendarSidebarProps {
  users: User[];
  visibleUserIds: Set<string>;
  onToggleUser: (userId: string) => void;
  currentUserId?: string;
  onDeleteParticipant?: (userId: string) => void;
  // Googleカレンダー関連
  onGoogleCalendarChange?: (selectedIds: string[]) => void;
}

export default function CalendarSidebar({
  users,
  visibleUserIds,
  onToggleUser,
  currentUserId,
  onDeleteParticipant,
  onGoogleCalendarChange,
}: CalendarSidebarProps) {
  const { data: session } = useSession();
  const [googleCalendars, setGoogleCalendars] = useState<GoogleCalendar[]>([]);
  const [selectedCalendarIds, setSelectedCalendarIds] = useState<string[]>([]);
  const [isLoadingCalendars, setIsLoadingCalendars] = useState(false);
  const [showGoogleCalendars, setShowGoogleCalendars] = useState(true);

  // 初期化：ローカルストレージから選択済みカレンダーを読み込み
  useEffect(() => {
    const saved = localStorage.getItem("calmatch_selected_calendars");
    if (saved) {
      setSelectedCalendarIds(JSON.parse(saved));
    }
  }, []);

  // Googleカレンダー一覧を取得
  const fetchCalendars = useCallback(async () => {
    if (!session) return;
    
    setIsLoadingCalendars(true);
    try {
      const res = await fetch("/api/calendar?action=list");
      if (res.ok) {
        const data = await res.json();
        setGoogleCalendars(data.calendars || []);
        
        // 初回で選択がない場合は、自分がオーナーのカレンダーのみを選択
        const saved = localStorage.getItem("calmatch_selected_calendars");
        if (!saved && data.calendars.length > 0) {
          const ownedCalendarIds = data.calendars
            .filter((c: GoogleCalendar) => c.accessRole === 'owner')
            .map((c: GoogleCalendar) => c.id);
          setSelectedCalendarIds(ownedCalendarIds);
          localStorage.setItem("calmatch_selected_calendars", JSON.stringify(ownedCalendarIds));
          onGoogleCalendarChange?.(ownedCalendarIds);
        }
      }
    } catch (error) {
      console.error("カレンダー取得エラー:", error);
    } finally {
      setIsLoadingCalendars(false);
    }
  }, [session, onGoogleCalendarChange]);

  // セッションがあれば自動でカレンダーを取得
  useEffect(() => {
    if (session) {
      fetchCalendars();
    }
  }, [session, fetchCalendars]);

  // カレンダーの選択を切り替え
  const handleToggleCalendar = useCallback((calendarId: string) => {
    setSelectedCalendarIds(prev => {
      const newIds = prev.includes(calendarId)
        ? prev.filter(id => id !== calendarId)
        : [...prev, calendarId];
      
      localStorage.setItem("calmatch_selected_calendars", JSON.stringify(newIds));
      
      // 非同期でイベントを発火（レンダリング中のstate更新を避ける）
      setTimeout(() => {
        window.dispatchEvent(new Event("storage"));
        onGoogleCalendarChange?.(newIds);
      }, 0);
      
      return newIds;
    });
  }, [onGoogleCalendarChange]);

  const handleDelete = (userId: string, displayName: string) => {
    if (confirm(`「${displayName}」を参加者から削除しますか？\nこの参加者の空き日程もすべて削除されます。`)) {
      onDeleteParticipant?.(userId);
    }
  };

  return (
    <div className="w-56 bg-white border-r border-gray-200 flex flex-col h-full">
      {/* ヘッダー */}
      <div className="p-3 border-b border-gray-100">
        <h2 className="text-sm font-semibold text-gray-600">参加者</h2>
      </div>

      {/* ユーザー一覧 */}
      <div className="flex-1 overflow-y-auto p-2">
        {users.length === 0 ? (
          <p className="text-xs text-gray-400 p-2">参加者がいません</p>
        ) : (
          <div className="space-y-1">
            {users.map((user) => {
              const isVisible = visibleUserIds.has(user.id);
              const isCurrentUser = user.id === currentUserId;

              return (
                <label
                  key={user.id}
                  className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 cursor-pointer group"
                >
                  {/* カスタムチェックボックス */}
                  <div className="relative flex-shrink-0">
                    <input
                      type="checkbox"
                      checked={isVisible}
                      onChange={() => onToggleUser(user.id)}
                      className="sr-only"
                    />
                    <div
                      className={`w-4 h-4 rounded border-2 transition-colors ${
                        isVisible
                          ? 'border-transparent'
                          : 'border-gray-300 bg-white'
                      }`}
                      style={{
                        backgroundColor: isVisible ? user.color : undefined,
                      }}
                    >
                      {isVisible && (
                        <svg
                          className="w-3 h-3 text-white absolute top-0.5 left-0.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={3}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      )}
                    </div>
                  </div>

                  {/* カラードット */}
                  <div
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                    style={{ backgroundColor: user.color }}
                  />

                  {/* ユーザー名 */}
                  <span
                    className={`text-sm truncate flex-1 ${
                      isVisible ? 'text-gray-700' : 'text-gray-400'
                    }`}
                  >
                    {user.displayName}
                    {isCurrentUser && (
                      <span className="text-xs text-gray-400 ml-1">(自分)</span>
                    )}
                  </span>

                  {/* 削除ボタン（自分のみ、または他のユーザー） */}
                  {isCurrentUser && onDeleteParticipant && (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDelete(user.id, user.displayName);
                      }}
                      className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-opacity"
                      title="参加を取り消す"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                        />
                      </svg>
                    </button>
                  )}
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* フッター（Googleカレンダー） */}
      {session && (
        <div className="border-t border-gray-100">
          {/* Googleカレンダーヘッダー */}
          <button
            onClick={() => setShowGoogleCalendars(!showGoogleCalendars)}
            className="w-full p-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <span className="text-sm font-semibold text-gray-600 flex items-center gap-2">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
                <path d="M3 10h18" stroke="currentColor" strokeWidth="2"/>
                <path d="M8 2v4M16 2v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              マイカレンダー
            </span>
            <svg
              className={`w-4 h-4 text-gray-400 transition-transform ${showGoogleCalendars ? 'rotate-180' : ''}`}
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Googleカレンダー一覧 */}
          {showGoogleCalendars && (
            <div className="px-2 pb-3 max-h-48 overflow-y-auto">
              {isLoadingCalendars ? (
                <p className="text-xs text-gray-400 p-2">読み込み中...</p>
              ) : googleCalendars.length === 0 ? (
                <button
                  onClick={fetchCalendars}
                  className="text-xs text-blue-500 hover:text-blue-600 p-2"
                >
                  カレンダーを読み込む
                </button>
              ) : (
                <div className="space-y-1">
                  {googleCalendars.map((calendar) => {
                    const isSelected = selectedCalendarIds.includes(calendar.id);
                    return (
                      <label
                        key={calendar.id}
                        className="flex items-center gap-2 px-2 py-1.5 rounded-md hover:bg-gray-50 cursor-pointer"
                      >
                        <div className="relative flex-shrink-0">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleCalendar(calendar.id)}
                            className="sr-only"
                          />
                          <div
                            className={`w-4 h-4 rounded border-2 transition-colors ${
                              isSelected
                                ? 'border-transparent'
                                : 'border-gray-300 bg-white'
                            }`}
                            style={{
                              backgroundColor: isSelected ? calendar.backgroundColor : undefined,
                            }}
                          >
                            {isSelected && (
                              <svg
                                className="w-3 h-3 text-white absolute top-0.5 left-0.5"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={3}
                                  d="M5 13l4 4L19 7"
                                />
                              </svg>
                            )}
                          </div>
                        </div>
                        <div
                          className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                          style={{ backgroundColor: calendar.backgroundColor }}
                        />
                        <span
                          className={`text-xs truncate flex-1 ${
                            isSelected ? 'text-gray-700' : 'text-gray-400'
                          }`}
                        >
                          {calendar.summary}
                          {calendar.accessRole !== 'owner' && (
                            <span className="text-[10px] text-gray-400 ml-1">(共有)</span>
                          )}
                        </span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* フッター */}
      <div className="p-3 border-t border-gray-100">
        <p className="text-xs text-gray-400">
          {users.length}人が参加中
        </p>
      </div>
    </div>
  );
}
