/**
 * 全員が空いている時間帯を表示するコンポーネント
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

interface MatchingSlotsDisplayProps {
  availabilities: Availability[];
  userIds: string[];
  requiredDuration: number; // 分
  participantCount: number;
  onShowDetail?: () => void;
}

export default function MatchingSlotsDisplay({
  availabilities,
  userIds,
  requiredDuration,
  participantCount,
  onShowDetail,
}: MatchingSlotsDisplayProps) {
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

  // 参加者が1人以下の場合
  if (participantCount < 2) {
    return (
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
          <span className="text-lg">🎯</span>
          全員の空き時間
        </h3>
        <p className="text-sm text-gray-500">
          2人以上が参加すると、全員の空き時間が表示されます
        </p>
      </div>
    );
  }

  // 誰も空き時間を登録していない場合
  if (availabilities.length === 0) {
    return (
      <div className="bg-gray-50 rounded-lg p-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
          <span className="text-lg">🎯</span>
          全員の空き時間
        </h3>
        <p className="text-sm text-gray-500">
          カレンダーで空き時間をドラッグして登録してください
        </p>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4 border border-green-200">
      <h3 className="text-sm font-semibold text-gray-700 mb-1 flex items-center gap-2">
        <span className="text-lg">🎯</span>
        全員の空き時間
        <span className="text-xs font-normal text-gray-500">
          ({formatDuration(requiredDuration)}以上)
        </span>
      </h3>
      
      {matchingSlots.length === 0 ? (
        <div className="mt-3">
          <p className="text-sm text-amber-700 bg-amber-50 rounded-md p-3 border border-amber-200">
            ⚠️ {formatDuration(requiredDuration)}以上の共通の空き時間がまだありません。
            <br />
            <span className="text-xs text-amber-600">
              より多くの時間帯を登録してみてください
            </span>
          </p>
        </div>
      ) : (
        <div className="mt-3 space-y-3 max-h-64 overflow-y-auto">
          {Array.from(slotsByDate.entries()).map(([dateKey, slots]) => (
            <div key={dateKey} className="bg-white rounded-md p-3 shadow-sm border border-green-100">
              <div className="text-sm font-medium text-gray-800 mb-2 flex items-center gap-2">
                <span className="text-green-600">📅</span>
                {formatDate(slots[0].startAt)}
              </div>
              <div className="space-y-1">
                {slots.map((slot, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between bg-green-100 rounded px-3 py-2"
                  >
                    <span className="text-sm font-medium text-green-800">
                      {formatTime(slot.startAt)} - {formatTime(slot.endAt)}
                    </span>
                    <span className="text-xs text-green-600 bg-green-200 px-2 py-0.5 rounded-full">
                      {formatDuration(slot.duration)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
      
      <div className="mt-3 text-xs text-gray-500 border-t border-green-200 pt-2 flex items-center justify-between">
        <span>{participantCount}人全員が空いている時間帯 ({matchingSlots.length}件)</span>
        {matchingSlots.length > 0 && onShowDetail && (
          <button
            onClick={onShowDetail}
            className="text-green-600 hover:text-green-800 font-medium flex items-center gap-1"
          >
            詳しく見る
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
