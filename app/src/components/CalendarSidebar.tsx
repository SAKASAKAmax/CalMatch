/**
 * CalendarSidebar - カレンダー表示設定サイドバー
 * 
 * 責務:
 * - 参加者（カレンダー）の一覧表示
 * - 表示/非表示の切り替え
 * 
 * TODO Phase 5: Googleカレンダー連携
 * - Googleカレンダーの各カレンダーも表示
 * - アカウントごとにグループ化
 */
'use client';

import { User } from '@/types';

interface CalendarSidebarProps {
  users: User[];
  visibleUserIds: Set<string>;
  onToggleUser: (userId: string) => void;
  currentUserId?: string;
}

export default function CalendarSidebar({
  users,
  visibleUserIds,
  onToggleUser,
  currentUserId,
}: CalendarSidebarProps) {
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
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* フッター（将来のGoogleカレンダー用） */}
      <div className="p-3 border-t border-gray-100">
        <p className="text-xs text-gray-400">
          {users.length}人が参加中
        </p>
        {/* TODO: Googleカレンダー追加ボタン
        <button className="mt-2 text-xs text-blue-500 hover:text-blue-600 flex items-center gap-1">
          <span>+ カレンダーを追加</span>
        </button>
        */}
      </div>
    </div>
  );
}
