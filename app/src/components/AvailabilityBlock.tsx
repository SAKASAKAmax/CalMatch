/**
 * AvailabilityBlock - 空き日程ブロックの表示コンポーネント
 * 
 * 責務:
 * - 空き日程の視覚的表示
 * - ユーザーごとの色分け
 * - ホバー時のアクション表示（削除ボタン、リサイズハンドル）
 * - 24:00表示のサポート
 * 
 * TODO Phase 3: ゲストユーザー対応
 * - 自分のブロックかどうかで編集可否を切り替え
 * 
 * TODO Phase 4: source表示
 * - manual / nl / google の区別を視覚的に表示
 */
'use client';

import { useState } from 'react';
import { Availability } from '@/types';

interface AvailabilityBlockProps {
  availability: Availability;
  color: string;
  userName: string;
  hourHeight: number;
  offsetIndex: number;
  totalInSlot: number;
  isOwnBlock?: boolean; // 自分のブロックかどうか
  onDelete?: (id: string) => void;
  onDragStart?: (id: string, e: React.MouseEvent) => void;
  onResizeStart?: (id: string, edge: 'top' | 'bottom', e: React.MouseEvent) => void;
  onSelect?: (id: string) => void;
  isDragging?: boolean;
  isResizing?: boolean;
  isSelected?: boolean;
}

export default function AvailabilityBlock({
  availability,
  color,
  userName,
  hourHeight,
  offsetIndex,
  totalInSlot,
  isOwnBlock = true,
  onDelete,
  onDragStart,
  onResizeStart,
  onSelect,
  isDragging,
  isResizing,
  isSelected,
}: AvailabilityBlockProps) {
  const [showActions, setShowActions] = useState(false);
  
  const startHour = availability.startAt.getHours();
  const startMinute = availability.startAt.getMinutes();
  let endHour = availability.endAt.getHours();
  const endMinute = availability.endAt.getMinutes();
  
  // 24:00（翌日の0:00）の場合は24として扱う
  if (endHour === 0 && endMinute === 0 && availability.endAt > availability.startAt) {
    endHour = 24;
  }

  // 位置とサイズを計算
  const top = (startHour + startMinute / 60) * hourHeight;
  const height = ((endHour - startHour) + (endMinute - startMinute) / 60) * hourHeight;

  // 重なりがあっても同じ幅で重ねて表示
  const width = '90%';
  const left = '5%';

  // 時間表示（24:00の場合は特別処理）
  const formatTimeShort = (date: Date, isEnd: boolean = false) => {
    const h = date.getHours();
    const m = date.getMinutes();
    // 終了時間が0:00で、かつ開始より後の場合は24:00と表示
    if (isEnd && h === 0 && m === 0 && date > availability.startAt) {
      return '24:00';
    }
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(availability.id);
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    // 自分のブロックでない場合はイベントを通過させる（下のレイヤーで新規作成可能に）
    if (!isOwnBlock) return;
    
    // 削除ボタンやリサイズハンドルクリック時はドラッグしない
    if ((e.target as HTMLElement).closest('button')) return;
    if ((e.target as HTMLElement).closest('.resize-handle')) return;
    e.stopPropagation();
    if (onSelect) {
      onSelect(availability.id);
    }
    if (onDragStart) {
      onDragStart(availability.id, e);
    }
  };

  const handleResizeTopStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onResizeStart) {
      onResizeStart(availability.id, 'top', e);
    }
  };

  const handleResizeBottomStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onResizeStart) {
      onResizeStart(availability.id, 'bottom', e);
    }
  };

  return (
    <div
      className={`availability-block absolute rounded-md shadow-sm overflow-visible ${isOwnBlock ? 'cursor-grab hover:shadow-md' : 'pointer-events-none'} transition-shadow group ${isDragging ? 'opacity-50 cursor-grabbing' : ''} ${isResizing ? 'opacity-70' : ''} ${isSelected ? 'ring-2 ring-blue-500 ring-offset-1' : ''}`}
      style={{
        top: `${top}px`,
        height: `${height}px`,
        width,
        left,
        backgroundColor: `${color}20`,
        borderLeft: `3px solid ${color}`,
      }}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      onMouseDown={handleMouseDown}
    >
      {/* 上端リサイズハンドル */}
      {showActions && onResizeStart && (
        <div
          className="resize-handle absolute top-0 left-0 right-0 h-2 cursor-n-resize bg-transparent hover:bg-blue-400/30 rounded-t-md"
          onMouseDown={handleResizeTopStart}
        />
      )}
      
      <div className="p-1 h-full relative overflow-hidden">
        <p
          className="text-xs font-medium truncate"
          style={{ color }}
        >
          {userName}
        </p>
        <p className="text-xs text-gray-500 truncate">
          {formatTimeShort(availability.startAt, false)} - {formatTimeShort(availability.endAt, true)}
        </p>
        
        {/* 削除ボタン */}
        {showActions && onDelete && (
          <button
            onClick={handleDelete}
            className="absolute top-0.5 right-0.5 w-5 h-5 flex items-center justify-center bg-red-500 hover:bg-red-600 text-white rounded-full text-xs transition-colors"
            title="削除"
          >
            ×
          </button>
        )}
      </div>

      {/* 下端リサイズハンドル */}
      {showActions && onResizeStart && (
        <div
          className="resize-handle absolute bottom-0 left-0 right-0 h-2 cursor-s-resize bg-transparent hover:bg-blue-400/30 rounded-b-md"
          onMouseDown={handleResizeBottomStart}
        />
      )}
    </div>
  );
}
