/**
 * 日程確定モーダル
 * 作成者が全員の空き時間から日程を選択して確定する
 * 
 * 2ステップ選択:
 * 1. 空き時間ブロックを選択
 * 2. そのブロック内で具体的な開始時間を選択（iOSスタイルピッカー）
 */
'use client';

import { useMemo, useState, useRef, useEffect, useCallback } from 'react';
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

// 開始時間の選択肢を生成（15分刻み）
function generateTimeOptions(slot: MatchingSlot, requiredDuration: number): Date[] {
  const options: Date[] = [];
  const interval = 15; // 15分刻み
  
  let current = new Date(slot.startAt);
  const maxStart = new Date(slot.endAt.getTime() - requiredDuration * 60 * 1000);
  
  while (current <= maxStart) {
    options.push(new Date(current));
    current = new Date(current.getTime() + interval * 60 * 1000);
  }
  
  return options;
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
  // ステップ管理: 'select-slot' | 'select-time'
  const [step, setStep] = useState<'select-slot' | 'select-time'>('select-slot');
  const [selectedSlot, setSelectedSlot] = useState<MatchingSlot | null>(null);
  const [selectedStartTime, setSelectedStartTime] = useState<Date | null>(null);
  const [isConfirming, setIsConfirming] = useState(false);
  
  // スクロールピッカー用のref
  const pickerRef = useRef<HTMLDivElement>(null);
  const itemHeight = 44; // 各項目の高さ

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

  // 選択したスロットの開始時間選択肢
  const timeOptions = useMemo(() => {
    if (!selectedSlot) return [];
    return generateTimeOptions(selectedSlot, requiredDuration);
  }, [selectedSlot, requiredDuration]);

  // 曜日を取得
  const getDayOfWeek = (date: Date): string => {
    const days = ['日', '月', '火', '水', '木', '金', '土'];
    return days[date.getDay()];
  };

  // スロット選択
  const handleSelectSlot = (slot: MatchingSlot) => {
    setSelectedSlot(slot);
    // スロットの長さがちょうどrequiredDurationの場合は自動で開始時間も設定
    const options = generateTimeOptions(slot, requiredDuration);
    if (options.length > 0) {
      // 最初の選択肢を初期値として設定
      setSelectedStartTime(options[0]);
    } else {
      setSelectedStartTime(null);
    }
    setStep('select-time');
  };

  // スクロールで選択を更新
  const handleScroll = useCallback(() => {
    if (!pickerRef.current || timeOptions.length === 0) return;
    
    const scrollTop = pickerRef.current.scrollTop;
    const index = Math.round(scrollTop / itemHeight);
    const clampedIndex = Math.max(0, Math.min(index, timeOptions.length - 1));
    
    if (timeOptions[clampedIndex]) {
      setSelectedStartTime(timeOptions[clampedIndex]);
    }
  }, [timeOptions, itemHeight]);

  // スクロールを特定のインデックスにスナップ
  const scrollToIndex = useCallback((index: number) => {
    if (!pickerRef.current) return;
    pickerRef.current.scrollTo({
      top: index * itemHeight,
      behavior: 'smooth',
    });
  }, [itemHeight]);

  // 選択肢をクリックしたとき
  const handleItemClick = useCallback((index: number) => {
    scrollToIndex(index);
    if (timeOptions[index]) {
      setSelectedStartTime(timeOptions[index]);
    }
  }, [scrollToIndex, timeOptions]);

  // ステップ2に遷移したとき、初期位置にスクロール
  useEffect(() => {
    if (step === 'select-time' && pickerRef.current && timeOptions.length > 0) {
      // 選択中の時間のインデックスを探す
      const selectedIndex = selectedStartTime 
        ? timeOptions.findIndex(t => t.getTime() === selectedStartTime.getTime())
        : 0;
      const targetIndex = selectedIndex >= 0 ? selectedIndex : 0;
      
      // 即座にスクロール位置を設定
      setTimeout(() => {
        if (pickerRef.current) {
          pickerRef.current.scrollTop = targetIndex * itemHeight;
        }
      }, 0);
    }
  }, [step, timeOptions, selectedStartTime, itemHeight]);

  // 戻るボタン
  const handleBack = () => {
    setStep('select-slot');
    setSelectedStartTime(null);
  };

  // 確定処理
  const handleConfirm = async () => {
    if (!selectedStartTime) return;
    
    setIsConfirming(true);
    try {
      await onConfirm({
        startAt: selectedStartTime,
        endAt: new Date(selectedStartTime.getTime() + requiredDuration * 60 * 1000),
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
                {step === 'select-slot' 
                  ? 'ステップ1: 空き時間を選択してください'
                  : 'ステップ2: 開始時間を選択してください'
                }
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
          
          {/* ステップインジケーター */}
          <div className="flex items-center gap-2 mt-3">
            <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm ${
              step === 'select-slot' ? 'bg-white text-blue-600' : 'bg-blue-500 text-white'
            }`}>
              <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold">
                {step === 'select-slot' ? '1' : '✓'}
              </span>
              <span>時間帯</span>
            </div>
            <div className="w-8 h-0.5 bg-blue-400" />
            <div className={`flex items-center gap-1 px-3 py-1 rounded-full text-sm ${
              step === 'select-time' ? 'bg-white text-blue-600' : 'bg-blue-500/50 text-blue-200'
            }`}>
              <span className="w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold">2</span>
              <span>開始時間</span>
            </div>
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
          ) : step === 'select-slot' ? (
            /* ステップ1: スロット選択 */
            <div className="space-y-4">
              <p className="text-sm text-gray-600 mb-4">
                {participantCount}人全員が{formatDuration(requiredDuration)}以上空いている時間帯です。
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
                    {slots.map((slot, index) => (
                      <button
                        key={index}
                        onClick={() => handleSelectSlot(slot)}
                        className="w-full px-4 py-3 flex items-center justify-between hover:bg-blue-50 transition-colors text-left"
                      >
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center text-green-600">
                            ⏰
                          </div>
                          <div>
                            <div className="font-medium text-gray-800">
                              {formatTime(slot.startAt)} 〜 {formatTime(slot.endAt)}
                            </div>
                            <div className="text-sm text-gray-500">
                              {formatDuration(slot.duration)}の空き
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-green-600 bg-green-100 px-2 py-1 rounded-full">
                            ✓ 全員OK
                          </span>
                          <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                          </svg>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* ステップ2: 開始時間選択 */
            <div className="space-y-4">
              {selectedSlot && (
                <>
                  <div className="bg-blue-50 rounded-lg p-4 mb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-blue-600 font-medium">選択した時間帯</p>
                        <p className="text-lg font-bold text-blue-800">
                          {formatDate(selectedSlot.startAt)} {formatTime(selectedSlot.startAt)} 〜 {formatTime(selectedSlot.endAt)}
                        </p>
                      </div>
                      <button
                        onClick={handleBack}
                        className="text-blue-600 hover:text-blue-800 text-sm flex items-center gap-1"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                        </svg>
                        変更
                      </button>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 text-center mb-4">
                    {formatDuration(requiredDuration)}の開始時間を選んでください
                  </p>
                  
                  {/* iOSスタイルスクロールピッカー */}
                  <div className="relative bg-gray-50 rounded-xl overflow-hidden">
                    {/* 選択ハイライト（中央のバー） */}
                    <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 h-11 bg-blue-100 border-y border-blue-200 rounded-lg pointer-events-none z-10" />
                    
                    {/* グラデーションオーバーレイ（上） */}
                    <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-gray-50 via-gray-50/80 to-transparent pointer-events-none z-20" />
                    
                    {/* グラデーションオーバーレイ（下） */}
                    <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-gray-50 via-gray-50/80 to-transparent pointer-events-none z-20" />
                    
                    {/* スクロールコンテナ */}
                    <div
                      ref={pickerRef}
                      onScroll={handleScroll}
                      className="h-[220px] overflow-y-auto scroll-smooth relative z-30"
                      style={{
                        scrollSnapType: 'y mandatory',
                        WebkitOverflowScrolling: 'touch',
                      }}
                    >
                      {/* 上部パディング（2アイテム分） */}
                      <div style={{ height: itemHeight * 2 }} />
                      
                      {timeOptions.map((time, index) => {
                        const isSelected = selectedStartTime?.getTime() === time.getTime();
                        const endTime = new Date(time.getTime() + requiredDuration * 60 * 1000);
                        return (
                          <div
                            key={index}
                            onClick={() => handleItemClick(index)}
                            className="flex items-center justify-center cursor-pointer transition-all"
                            style={{
                              height: itemHeight,
                              scrollSnapAlign: 'center',
                            }}
                          >
                            <div className={`flex items-center gap-4 transition-all ${
                              isSelected 
                                ? 'text-blue-700 font-bold text-xl' 
                                : 'text-gray-400 text-base'
                            }`}>
                              <span className="w-16 text-right">{formatTime(time)}</span>
                              <span className={isSelected ? 'text-blue-400' : 'text-gray-300'}>〜</span>
                              <span className="w-16">{formatTime(endTime)}</span>
                            </div>
                          </div>
                        );
                      })}
                      
                      {/* 下部パディング（2アイテム分） */}
                      <div style={{ height: itemHeight * 2 }} />
                    </div>
                  </div>
                  
                  {selectedStartTime && (
                    <div className="mt-6 p-4 bg-green-50 rounded-lg border border-green-200">
                      <p className="text-sm text-green-700 font-medium mb-1 text-center">確定する日時</p>
                      <p className="text-xl font-bold text-green-800 text-center">
                        {formatDate(selectedStartTime)}
                        {' '}
                        {formatTime(selectedStartTime)}
                        {' 〜 '}
                        {formatTime(new Date(selectedStartTime.getTime() + requiredDuration * 60 * 1000))}
                      </p>
                    </div>
                  )}
                </>
              )}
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
                {step === 'select-time' && (
                  <button
                    onClick={handleBack}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    ← 戻る
                  </button>
                )}
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  キャンセル
                </button>
                {step === 'select-time' && (
                  <button
                    onClick={handleConfirm}
                    disabled={!selectedStartTime || isConfirming}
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
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
