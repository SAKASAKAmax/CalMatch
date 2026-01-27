/**
 * 全員が空いている時間帯を詳細表示するモーダル
 */
'use client';

import { useMemo } from 'react';
import { Availability } from '@/types';
import {
  findMatchingSlots,
  formatTime,
  formatDate,
  formatDuration,
  MatchingSlot,
} from '@/utils/matchingSlots';

interface MatchingSlotsModalProps {
  availabilities: Availability[];
  userIds: string[];
  requiredDuration: number;
  participantCount: number;
  onClose: () => void;
}

export default function MatchingSlotsModal({
  availabilities,
  userIds,
  requiredDuration,
  participantCount,
  onClose,
}: MatchingSlotsModalProps) {
  // マッチングスロットを計算
  const matchingSlots = useMemo(() => {
    return findMatchingSlots(availabilities, userIds, requiredDuration);
  }, [availabilities, userIds, requiredDuration]);

  // 日付ごとにグループ化
  const slotsByDate = useMemo(() => {
    const grouped = new Map<string, MatchingSlot[]>();
    for (const slot of matchingSlots) {
      const dateKey = slot.date;
      if (!grouped.has(dateKey)) {
        grouped.set(dateKey, []);
      }
      grouped.get(dateKey)!.push(slot);
    }
    return grouped;
  }, [matchingSlots]);

  // 曜日を取得
  const getDayOfWeek = (date: Date): string => {
    const days = ['日', '月', '火', '水', '木', '金', '土'];
    return days[date.getDay()];
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] flex flex-col">
        {/* ヘッダー */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-green-500 to-emerald-600 rounded-t-xl">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <span className="text-2xl">🎯</span>
              全員の空き時間
            </h2>
            <p className="text-green-100 text-sm mt-1">
              {participantCount}人全員が{formatDuration(requiredDuration)}以上空いている時間帯
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white/80 hover:text-white transition-colors p-2"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* コンテンツ */}
        <div className="flex-1 overflow-y-auto p-6">
          {matchingSlots.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">😢</div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                共通の空き時間が見つかりません
              </h3>
              <p className="text-gray-500">
                参加者がより多くの時間帯を登録すると、<br />
                共通の空き時間が見つかりやすくなります。
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {Array.from(slotsByDate.entries()).map(([dateKey, slots]) => (
                <div key={dateKey} className="bg-gray-50 rounded-lg overflow-hidden">
                  {/* 日付ヘッダー */}
                  <div className="bg-gradient-to-r from-gray-100 to-gray-50 px-4 py-3 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-green-600 rounded-lg flex flex-col items-center justify-center text-white">
                        <span className="text-xs font-medium">
                          {getDayOfWeek(slots[0].startAt)}
                        </span>
                        <span className="text-lg font-bold leading-tight">
                          {slots[0].startAt.getDate()}
                        </span>
                      </div>
                      <div>
                        <div className="font-semibold text-gray-800">
                          {formatDate(slots[0].startAt)}
                        </div>
                        <div className="text-sm text-gray-500">
                          {slots.length}件の空き時間
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  {/* 時間帯リスト */}
                  <div className="divide-y divide-gray-100">
                    {slots.map((slot, index) => (
                      <div
                        key={index}
                        className="px-4 py-3 flex items-center justify-between hover:bg-white transition-colors"
                      >
                        <div className="flex items-center gap-4">
                          <div className="text-2xl">⏰</div>
                          <div>
                            <div className="font-medium text-gray-800 text-lg">
                              {formatTime(slot.startAt)} 〜 {formatTime(slot.endAt)}
                            </div>
                            <div className="text-sm text-gray-500">
                              {formatDuration(slot.duration)}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                            ✓ 全員OK
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* フッター */}
        <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-500">
              合計 {matchingSlots.length} 件の候補があります
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition-colors"
            >
              閉じる
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
