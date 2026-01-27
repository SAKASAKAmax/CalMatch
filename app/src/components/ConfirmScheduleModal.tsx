/**
 * 日程確定モーダル
 * 作成者が全員の空き時間から日程を選択して確定する
 */
'use client';

import { useMemo, useState } from 'react';
import { Availability, ConfirmedSlot } from '@/types';
import {
  findMatchingSlots,
  formatTime,
  formatDate,
  formatDuration,
  MatchingSlot,
} from '@/utils/matchingSlots';

interface ConfirmScheduleModalProps {
  availabilities: Availability[];
  userIds: string[];
  requiredDuration: number;
  participantCount: number;
  onConfirm: (slot: ConfirmedSlot) => void;
  onCancel: () => void;
  onClose: () => void;
}

export default function ConfirmScheduleModal({
  availabilities,
  userIds,
  requiredDuration,
  participantCount,
  onConfirm,
  onCancel,
  onClose,
}: ConfirmScheduleModalProps) {
  const [selectedSlot, setSelectedSlot] = useState<MatchingSlot | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);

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

  // 確定処理
  const handleConfirm = async () => {
    if (!selectedSlot) return;
    
    setIsConfirming(true);
    try {
      await onConfirm({
        startAt: selectedSlot.startAt,
        endAt: new Date(selectedSlot.startAt.getTime() + requiredDuration * 60 * 1000),
      });
    } finally {
      setIsConfirming(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[85vh] flex flex-col">
        {/* ヘッダー */}
        <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <span className="text-2xl">📌</span>
                日程を確定する
              </h2>
              <p className="text-blue-100 text-sm mt-1">
                全員が参加できる時間帯から選択してください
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
        </div>

        {/* コンテンツ */}
        <div className="flex-1 overflow-y-auto p-6">
          {matchingSlots.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">😢</div>
              <h3 className="text-lg font-semibold text-gray-700 mb-2">
                共通の空き時間がありません
              </h3>
              <p className="text-gray-500 mb-6">
                参加者がより多くの時間帯を登録するか、<br />
                日程調整の長さを短くしてみてください。
              </p>
              <button
                onClick={onCancel}
                className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                調整を中止する
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-sm text-gray-600 mb-4">
                {participantCount}人全員が{formatDuration(requiredDuration)}以上空いている時間帯です。
                クリックして選択してください。
              </p>
              
              {Array.from(slotsByDate.entries()).map(([dateKey, slots]) => (
                <div key={dateKey} className="bg-gray-50 rounded-lg overflow-hidden">
                  {/* 日付ヘッダー */}
                  <div className="bg-gray-100 px-4 py-3 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-600 rounded-lg flex flex-col items-center justify-center text-white">
                        <span className="text-xs font-medium">
                          {getDayOfWeek(slots[0].startAt)}
                        </span>
                        <span className="text-sm font-bold leading-tight">
                          {slots[0].startAt.getDate()}
                        </span>
                      </div>
                      <div className="font-medium text-gray-800">
                        {formatDate(slots[0].startAt)}
                      </div>
                    </div>
                  </div>
                  
                  {/* 時間帯リスト */}
                  <div className="divide-y divide-gray-100">
                    {slots.map((slot, index) => {
                      const isSelected = selectedSlot?.startAt.getTime() === slot.startAt.getTime();
                      return (
                        <button
                          key={index}
                          onClick={() => setSelectedSlot(slot)}
                          className={`w-full px-4 py-3 flex items-center justify-between transition-colors text-left ${
                            isSelected
                              ? 'bg-blue-100 border-l-4 border-blue-600'
                              : 'hover:bg-gray-100'
                          }`}
                        >
                          <div className="flex items-center gap-4">
                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              isSelected
                                ? 'border-blue-600 bg-blue-600'
                                : 'border-gray-400'
                            }`}>
                              {isSelected && (
                                <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              )}
                            </div>
                            <div>
                              <div className="font-medium text-gray-800">
                                {formatTime(slot.startAt)} 〜 {formatTime(slot.endAt)}
                              </div>
                              <div className="text-sm text-gray-500">
                                {formatDuration(slot.duration)}
                              </div>
                            </div>
                          </div>
                          <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                            ✓ 全員OK
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* フッター */}
        {matchingSlots.length > 0 && (
          <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-xl">
            <div className="flex items-center justify-between">
              <button
                onClick={onCancel}
                className="px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
              >
                調整を中止
              </button>
              <div className="flex items-center gap-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  キャンセル
                </button>
                <button
                  onClick={handleConfirm}
                  disabled={!selectedSlot || isConfirming}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center gap-2"
                >
                  {isConfirming ? (
                    <>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      確定中...
                    </>
                  ) : (
                    <>
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                      この日程で確定
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
