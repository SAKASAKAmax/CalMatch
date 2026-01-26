/**
 * CalMatch - メインページ
 * 
 * 現在のフェーズ: Phase 2（手動登録MVP）完了
 * 
 * 実装済み機能:
 * - ドラッグによる空き日程登録
 * - ブロックの移動（ドラッグ＆ドロップ）
 * - ブロックのリサイズ（15分単位、30分/1時間優先スナップ）
 * - ブロックの削除（×ボタン、Delete/Backspaceキー）
 * - ローカルストレージ保存
 * - 隣接ブロックの自動結合
 * 
 * TODO Phase 3: 調整リンク・ゲスト参加
 * - Schedule（調整）エンティティの追加
 * - 調整リンク発行機能
 * - ゲストユーザーの空き日程登録（名前入力のみ）
 * - 最大人数・回答期限の制御
 * 
 * TODO Phase 4: 自然言語登録
 * - テキスト入力欄
 * - LLMによる時間帯抽出
 * - 抽出結果の確認UI
 * 
 * TODO Phase 5: Googleカレンダー連携
 * - OAuth認証
 * - カレンダー背景表示（読み取り専用）
 */
'use client';

import { useState, useEffect, useCallback } from 'react';
import WeekCalendar from '@/components/WeekCalendar';
import { dummyUsers, dummyAvailabilities } from '@/data/dummyData';
import { Availability } from '@/types';

const STORAGE_KEY = 'calmatch_availabilities';

// 隣接するブロックを結合する関数
const mergeAdjacentBlocks = (availabilities: Availability[]): Availability[] => {
  // ユーザーと日付でグループ化
  const groups = new Map<string, Availability[]>();
  
  availabilities.forEach(av => {
    const dateKey = `${av.userId}_${av.startAt.toDateString()}`;
    if (!groups.has(dateKey)) {
      groups.set(dateKey, []);
    }
    groups.get(dateKey)!.push(av);
  });
  
  const result: Availability[] = [];
  
  groups.forEach((blocks) => {
    if (blocks.length <= 1) {
      result.push(...blocks);
      return;
    }
    
    // 開始時間でソート
    const sorted = [...blocks].sort((a, b) => a.startAt.getTime() - b.startAt.getTime());
    
    let current = { ...sorted[0] };
    
    for (let i = 1; i < sorted.length; i++) {
      const next = sorted[i];
      
      // 現在のブロックの終了時間と次のブロックの開始時間が同じ場合、結合
      if (current.endAt.getTime() === next.startAt.getTime()) {
        // 結合：終了時間を延長
        current = {
          ...current,
          endAt: next.endAt,
        };
      } else if (current.endAt.getTime() > next.startAt.getTime()) {
        // 重なっている場合：終了時間を延長（最大値を取る）
        current = {
          ...current,
          endAt: current.endAt.getTime() > next.endAt.getTime() ? current.endAt : next.endAt,
        };
      } else {
        // 隣接していない場合：現在のブロックを結果に追加し、次に進む
        result.push(current);
        current = { ...next };
      }
    }
    
    result.push(current);
  });
  
  return result;
};

export default function Home() {
  const [availabilities, setAvailabilities] = useState<Availability[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // ローカルストレージから読み込み
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        // Dateオブジェクトをrehydrate
        const rehydrated = parsed.map((av: any) => ({
          ...av,
          startAt: new Date(av.startAt),
          endAt: new Date(av.endAt),
        }));
        setAvailabilities(rehydrated);
      } catch {
        setAvailabilities(dummyAvailabilities);
      }
    } else {
      setAvailabilities(dummyAvailabilities);
    }
    setIsLoaded(true);
  }, []);

  // ローカルストレージに保存
  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(availabilities));
    }
  }, [availabilities, isLoaded]);

  const handleAddAvailability = useCallback((availability: Availability) => {
    setAvailabilities(prev => mergeAdjacentBlocks([...prev, availability]));
  }, []);

  const handleUpdateAvailability = useCallback((id: string, updates: Partial<Availability>) => {
    setAvailabilities(prev => {
      const updated = prev.map(av => av.id === id ? { ...av, ...updates } : av);
      return mergeAdjacentBlocks(updated);
    });
  }, []);

  const handleDeleteAvailability = useCallback((id: string) => {
    setAvailabilities(prev => prev.filter(av => av.id !== id));
  }, []);

  if (!isLoaded) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <div className="text-gray-500">読み込み中...</div>
      </main>
    );
  }

  return (
    <main className="min-h-screen">
      <WeekCalendar 
        users={dummyUsers} 
        availabilities={availabilities}
        onAddAvailability={handleAddAvailability}
        onUpdateAvailability={handleUpdateAvailability}
        onDeleteAvailability={handleDeleteAvailability}
      />
    </main>
  );
}
