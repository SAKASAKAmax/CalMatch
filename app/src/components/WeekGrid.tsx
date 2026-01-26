/**
 * WeekGrid - 週カレンダーのメイングリッド
 * 
 * 責務:
 * - 時間スロットの表示
 * - ドラッグによる新規ブロック作成
 * - ブロックの移動（ドラッグ＆ドロップ）
 * - ブロックのリサイズ（15分単位）
 * - ブロックの削除（Delete/Backspaceキー）
 * 
 * TODO Phase 3: ゲストユーザー対応
 * - currentUserをpropsで受け取るように変更
 * - 他ユーザーのブロックは表示のみ（編集不可）
 */
'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { User, Availability, WeekDay, GoogleCalendarEvent } from '@/types';
import { isSameDay } from '@/utils/dateUtils';
import AvailabilityBlock from './AvailabilityBlock';

interface WeekGridProps {
  weekDays: WeekDay[];
  users: User[];
  availabilities: Availability[];
  hourHeight: number;
  currentUser?: User; // Phase 3: 現在操作中のユーザー
  googleEvents?: GoogleCalendarEvent[]; // Phase 5: Googleカレンダーイベント
  onAddAvailability?: (availability: Availability) => void;
  onUpdateAvailability?: (id: string, updates: Partial<Availability>) => void;
  onDeleteAvailability?: (id: string) => void;
}

// 15分単位に丸める（30分、1時間に近い場合は優先的にスナップ）
const SNAP_THRESHOLD = 7; // 分単位での閾値
const roundToUnit = (minutes: number): number => {
  // 0分または60分に近い場合（1時間単位にスナップ）
  if (minutes <= SNAP_THRESHOLD) return 0;
  if (minutes >= 60 - SNAP_THRESHOLD) return 60;
  
  // 30分に近い場合（30分単位にスナップ）
  if (Math.abs(minutes - 30) <= SNAP_THRESHOLD) return 30;
  
  // それ以外は15分単位
  return Math.round(minutes / 15) * 15;
};

// 時間を小数で表現（例: 10:30 → 10.5）
const toDecimalHour = (hour: number, minute: number): number => {
  return hour + minute / 60;
};

// 終了時間を小数で表現（24:00対応）
const getEndDecimalHour = (endAt: Date, startAt: Date): number => {
  const hour = endAt.getHours();
  const minute = endAt.getMinutes();
  // 0:00で、かつ開始より後なら24:00として扱う
  if (hour === 0 && minute === 0 && endAt > startAt) {
    return 24;
  }
  return toDecimalHour(hour, minute);
};

// 小数時間を「HH:MM」形式に変換
const formatTime = (decimalTime: number): string => {
  const hour = Math.floor(decimalTime);
  const minute = Math.round((decimalTime - hour) * 60);
  return `${hour}:${minute.toString().padStart(2, '0')}`;
};

interface DragState {
  dayIndex: number;
  startTime: number; // 小数表現 (例: 10.5 = 10:30)
  endTime: number;
}

interface BlockDragState {
  availabilityId: string;
  originalDayIndex: number;
  originalStartTime: number;
  duration: number;
  currentDayIndex: number;
  currentStartTime: number;
  mouseOffset: number; // マウス位置とブロック上辺のオフセット（時間単位）
}

interface ResizeState {
  availabilityId: string;
  dayIndex: number;
  edge: 'top' | 'bottom';
  originalStartTime: number;
  originalEndTime: number;
  currentStartTime: number;
  currentEndTime: number;
}

export default function WeekGrid({
  weekDays,
  users,
  availabilities,
  hourHeight,
  currentUser: currentUserProp,
  googleEvents = [],
  onAddAvailability,
  onUpdateAvailability,
  onDeleteAvailability,
}: WeekGridProps) {
  const [dragState, setDragState] = useState<DragState | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [blockDragState, setBlockDragState] = useState<BlockDragState | null>(null);
  const [resizeState, setResizeState] = useState<ResizeState | null>(null);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(null);
  const dragStartRef = useRef<{ dayIndex: number; time: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  // 現在のユーザー（propsから受け取るか、最初のユーザーを使用）
  const currentUser = currentUserProp || users[0];

  // Y座標から時間（小数）を計算
  const getTimeFromY = useCallback((y: number, containerTop: number): number => {
    const relativeY = y - containerTop;
    const rawHour = relativeY / hourHeight;
    const totalMinutes = rawHour * 60;
    const roundedMinutes = roundToUnit(totalMinutes % 60);
    const baseHour = Math.floor(rawHour);
    // 60分にスナップした場合は次の時間
    const finalTime = roundedMinutes >= 60 
      ? baseHour + 1 
      : baseHour + roundedMinutes / 60;
    return Math.max(0, Math.min(24, finalTime));
  }, [hourHeight]);

  // Deleteキーでブロック削除
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedBlockId && onDeleteAvailability) {
        e.preventDefault();
        onDeleteAvailability(selectedBlockId);
        setSelectedBlockId(null);
      }
      if (e.key === 'Escape') {
        setSelectedBlockId(null);
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedBlockId, onDeleteAvailability]);

  // ブロック選択
  const handleBlockSelect = useCallback((id: string) => {
    setSelectedBlockId(id);
  }, []);

  // リサイズ開始
  const handleResizeStart = useCallback((availabilityId: string, edge: 'top' | 'bottom', e: React.MouseEvent) => {
    const av = availabilities.find(a => a.id === availabilityId);
    if (!av) return;
    
    // 自分のブロックのみリサイズ可能
    if (av.userId !== currentUser?.id) return;
    
    const dayIndex = weekDays.findIndex(d => isSameDay(d.date, av.startAt));
    if (dayIndex === -1) return;
    
    const startTime = toDecimalHour(av.startAt.getHours(), av.startAt.getMinutes());
    const endTime = getEndDecimalHour(av.endAt, av.startAt);
    
    setResizeState({
      availabilityId,
      dayIndex,
      edge,
      originalStartTime: startTime,
      originalEndTime: endTime,
      currentStartTime: startTime,
      currentEndTime: endTime,
    });
    setSelectedBlockId(availabilityId);
  }, [availabilities, currentUser, weekDays]);

  // リサイズ中のマウス移動
  const handleResizeMouseMove = useCallback((time: number) => {
    if (!resizeState) return;
    
    const minDuration = 0.5; // 最小30分
    
    // 時間を15分単位にスナップ
    const hour = Math.floor(time);
    const minutes = (time - hour) * 60;
    const roundedMinutes = roundToUnit(minutes);
    const snappedTime = roundedMinutes >= 60 ? hour + 1 : hour + roundedMinutes / 60;
    const clampedTime = Math.max(0, Math.min(24, snappedTime));
    
    if (resizeState.edge === 'top') {
      // 上端を動かす（開始時間を変更）
      const newStartTime = Math.max(0, Math.min(clampedTime, resizeState.currentEndTime - minDuration));
      setResizeState(prev => prev ? { ...prev, currentStartTime: newStartTime } : null);
    } else {
      // 下端を動かす（終了時間を変更）- 24時まで可能
      const newEndTime = Math.min(24, Math.max(clampedTime, resizeState.currentStartTime + minDuration));
      setResizeState(prev => prev ? { ...prev, currentEndTime: newEndTime } : null);
    }
  }, [resizeState]);

  // リサイズ終了
  const handleResizeMouseUp = useCallback(() => {
    if (!resizeState || !onUpdateAvailability) {
      setResizeState(null);
      return;
    }
    
    const av = availabilities.find(a => a.id === resizeState.availabilityId);
    if (!av) {
      setResizeState(null);
      return;
    }
    
    const startHour = Math.floor(resizeState.currentStartTime);
    const startMinute = Math.round((resizeState.currentStartTime - startHour) * 60);
    const endHour = Math.floor(resizeState.currentEndTime);
    const endMinute = Math.round((resizeState.currentEndTime - endHour) * 60);
    
    const newStartAt = new Date(av.startAt);
    newStartAt.setHours(startHour, startMinute, 0, 0);
    const newEndAt = new Date(av.endAt);
    newEndAt.setHours(endHour, endMinute, 0, 0);
    
    onUpdateAvailability(resizeState.availabilityId, {
      startAt: newStartAt,
      endAt: newEndAt,
    });
    
    setResizeState(null);
  }, [resizeState, availabilities, onUpdateAvailability]);

  // ブロックのドラッグ開始
  const handleBlockDragStart = useCallback((availabilityId: string, e: React.MouseEvent) => {
    const av = availabilities.find(a => a.id === availabilityId);
    if (!av) return;
    
    // 自分のブロックのみ移動可能
    if (av.userId !== currentUser?.id) return;
    
    const dayIndex = weekDays.findIndex(d => isSameDay(d.date, av.startAt));
    if (dayIndex === -1) return;
    
    const startTime = toDecimalHour(av.startAt.getHours(), av.startAt.getMinutes());
    const endTime = getEndDecimalHour(av.endAt, av.startAt);
    const duration = endTime - startTime;
    
    // マウス位置とブロック上辺のオフセットを計算
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mouseTime = (e.clientY - rect.top) / hourHeight;
    const mouseOffset = mouseTime - startTime;
    
    setBlockDragState({
      availabilityId,
      originalDayIndex: dayIndex,
      originalStartTime: startTime,
      duration,
      currentDayIndex: dayIndex,
      currentStartTime: startTime,
      mouseOffset,
    });
    setSelectedBlockId(availabilityId);
  }, [availabilities, currentUser, weekDays, hourHeight]);

  // ブロック移動中のマウス移動
  const handleBlockMouseMove = useCallback((dayIndex: number, time: number) => {
    if (!blockDragState) return;
    
    // マウス位置からオフセットを引いてブロック上辺の位置を計算
    const rawStartTime = time - blockDragState.mouseOffset;
    
    // 15分単位にスナップ
    const hour = Math.floor(rawStartTime);
    const minutes = (rawStartTime - hour) * 60;
    const roundedMinutes = roundToUnit(minutes);
    const newStartTime = roundedMinutes >= 60 ? hour + 1 : hour + roundedMinutes / 60;
    
    // 24時を超えないように制限
    const maxStartTime = 24 - blockDragState.duration;
    const clampedTime = Math.max(0, Math.min(newStartTime, maxStartTime));
    
    setBlockDragState(prev => prev ? {
      ...prev,
      currentDayIndex: dayIndex,
      currentStartTime: clampedTime,
    } : null);
  }, [blockDragState]);

  // ブロック移動終了
  const handleBlockMouseUp = useCallback(() => {
    if (!blockDragState || !onUpdateAvailability) {
      setBlockDragState(null);
      return;
    }
    
    const newDay = weekDays[blockDragState.currentDayIndex].date;
    const startHour = Math.floor(blockDragState.currentStartTime);
    const startMinute = Math.round((blockDragState.currentStartTime - startHour) * 60);
    const endTime = blockDragState.currentStartTime + blockDragState.duration;
    const endHour = Math.floor(endTime);
    const endMinute = Math.round((endTime - endHour) * 60);
    
    const newStartAt = new Date(newDay);
    newStartAt.setHours(startHour, startMinute, 0, 0);
    const newEndAt = new Date(newDay);
    newEndAt.setHours(endHour, endMinute, 0, 0);
    
    onUpdateAvailability(blockDragState.availabilityId, {
      startAt: newStartAt,
      endAt: newEndAt,
    });
    
    setBlockDragState(null);
  }, [blockDragState, weekDays, onUpdateAvailability]);

  // マウスダウン開始
  const handleMouseDown = useCallback((dayIndex: number, time: number, e: React.MouseEvent) => {
    // 既存のブロック上でない場合のみドラッグ開始
    if ((e.target as HTMLElement).closest('.availability-block')) return;
    
    e.preventDefault();
    dragStartRef.current = { dayIndex, time };
    setDragState({ dayIndex, startTime: time, endTime: Math.min(24, time + 0.5) }); // 最低30分、最大24時
    setIsDragging(true);
  }, []);

  // マウス移動中（新規作成ドラッグ & ブロック移動 & リサイズに対応）
  const handleMouseMove = useCallback((dayIndex: number, time: number) => {
    // リサイズ中
    if (resizeState) {
      handleResizeMouseMove(time);
      return;
    }
    
    // ブロック移動中
    if (blockDragState) {
      handleBlockMouseMove(dayIndex, time);
      return;
    }
    
    // 新規作成ドラッグ中
    if (!isDragging || !dragStartRef.current) return;
    if (dayIndex !== dragStartRef.current.dayIndex) return;
    
    const startTime = Math.min(dragStartRef.current.time, time);
    const endTime = Math.min(24, Math.max(dragStartRef.current.time, time) + 0.5); // 最低30分、最大24時
    
    setDragState({ dayIndex, startTime, endTime });
  }, [isDragging, blockDragState, handleBlockMouseMove, resizeState, handleResizeMouseMove]);

  // マウスアップ（新規作成 & ブロック移動 & リサイズに対応）
  const handleMouseUp = useCallback(() => {
    // リサイズ中
    if (resizeState) {
      handleResizeMouseUp();
      return;
    }
    
    // ブロック移動中
    if (blockDragState) {
      handleBlockMouseUp();
      return;
    }
    
    // 新規作成ドラッグ中
    if (!isDragging || !dragState || !currentUser || !onAddAvailability) {
      setIsDragging(false);
      setDragState(null);
      dragStartRef.current = null;
      return;
    }

    const day = weekDays[dragState.dayIndex].date;
    const startHour = Math.floor(dragState.startTime);
    const startMinute = Math.round((dragState.startTime - startHour) * 60);
    const endHour = Math.floor(dragState.endTime);
    const endMinute = Math.round((dragState.endTime - endHour) * 60);
    
    const startAt = new Date(day);
    startAt.setHours(startHour, startMinute, 0, 0);
    const endAt = new Date(day);
    endAt.setHours(endHour, endMinute, 0, 0);

    const newAvailability: Availability = {
      id: `av_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      userId: currentUser.id,
      startAt,
      endAt,
      createdBy: currentUser.id,
      source: 'manual',
    };

    onAddAvailability(newAvailability);
    
    setIsDragging(false);
    setDragState(null);
    dragStartRef.current = null;
  }, [isDragging, dragState, currentUser, weekDays, onAddAvailability, blockDragState, handleBlockMouseUp, resizeState, handleResizeMouseUp]);

  // ドキュメントレベルのマウスイベント（ドラッグ中にグリッド外でも追跡）
  useEffect(() => {
    if (!isDragging && !resizeState && !blockDragState) return;
    
    const handleDocumentMouseMove = (e: MouseEvent) => {
      if (!containerRef.current) return;
      
      const rect = containerRef.current.getBoundingClientRect();
      const gridHeight = 24 * hourHeight;
      const relativeY = e.clientY - rect.top;
      
      // グリッドの下外に出た場合は強制的に24時
      let finalTime: number;
      if (relativeY >= gridHeight) {
        finalTime = 24;
      } else if (relativeY <= 0) {
        finalTime = 0;
      } else {
        const rawTime = relativeY / hourHeight;
        const hour = Math.floor(rawTime);
        const minutes = (rawTime - hour) * 60;
        const roundedMinutes = roundToUnit(minutes);
        const roundedTime = roundedMinutes >= 60 ? hour + 1 : hour + roundedMinutes / 60;
        finalTime = Math.max(0, Math.min(24, roundedTime));
      }
      
      // どの列かを計算
      const colWidth = rect.width / 7;
      const dayIndex = Math.min(6, Math.max(0, Math.floor((e.clientX - rect.left) / colWidth)));
      
      if (resizeState) {
        handleResizeMouseMove(finalTime);
      } else if (blockDragState) {
        handleBlockMouseMove(dayIndex, finalTime);
      } else if (isDragging && dragStartRef.current) {
        if (dayIndex === dragStartRef.current.dayIndex) {
          const startTime = Math.min(dragStartRef.current.time, finalTime);
          const endTime = Math.min(24, Math.max(dragStartRef.current.time, finalTime) + 0.5);
          setDragState({ dayIndex, startTime, endTime });
        }
      }
    };
    
    const handleDocumentMouseUp = () => {
      // ドラッグ・リサイズ・移動を終了
      if (resizeState) {
        handleResizeMouseUp();
      } else if (blockDragState) {
        handleBlockMouseUp();
      } else if (isDragging) {
        handleMouseUp();
      }
    };
    
    document.addEventListener('mousemove', handleDocumentMouseMove);
    document.addEventListener('mouseup', handleDocumentMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleDocumentMouseMove);
      document.removeEventListener('mouseup', handleDocumentMouseUp);
    };
  }, [isDragging, resizeState, blockDragState, hourHeight, handleResizeMouseMove, handleBlockMouseMove, handleMouseUp, handleResizeMouseUp, handleBlockMouseUp]);

  // 特定の日・時間帯での重なり人数を計算
  const getOverlapCount = (day: Date, hour: number): number => {
    return availabilities.filter((av) => {
      if (!isSameDay(av.startAt, day)) return false;
      const startHour = av.startAt.getHours();
      let endHour = av.endAt.getHours();
      // 24:00（翌日0:00）の場合
      if (endHour === 0 && av.endAt.getMinutes() === 0 && av.endAt > av.startAt) {
        endHour = 24;
      }
      return hour >= startHour && hour < endHour;
    }).length;
  };

  // 特定の日の空き日程を取得
  const getAvailabilitiesForDay = (day: Date): Availability[] => {
    return availabilities.filter((av) => isSameDay(av.startAt, day));
  };

  // 特定の日のGoogleカレンダーイベントを取得
  const getGoogleEventsForDay = (day: Date): GoogleCalendarEvent[] => {
    return googleEvents.filter((event) => {
      if (event.isAllDay) {
        // 終日イベントの場合はdate部分だけで比較
        const eventDate = new Date(event.start);
        return isSameDay(eventDate, day);
      }
      const eventStart = new Date(event.start);
      return isSameDay(eventStart, day);
    });
  };

  // ユーザーIDから色を取得
  const getUserColor = (userId: string): string => {
    const user = users.find((u) => u.id === userId);
    return user?.color ?? '#6B7280';
  };

  // 時間の配列（0〜23時）
  const hours = Array.from({ length: 24 }, (_, i) => i);

  // グリッド全体のマウス移動（リサイズ・ドラッグ中の追跡用）
  const handleGridMouseMove = useCallback((e: React.MouseEvent) => {
    if (!resizeState && !blockDragState && !isDragging) return;
    
    const target = e.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const relativeY = e.clientY - rect.top;
    const rawTime = relativeY / hourHeight;
    
    // 時間を丸める
    const hour = Math.floor(rawTime);
    const minutes = (rawTime - hour) * 60;
    const roundedMinutes = roundToUnit(minutes);
    const roundedTime = roundedMinutes >= 60 ? hour + 1 : hour + roundedMinutes / 60;
    // 24時を超えても良いように計算し、最後にclamp
    const finalTime = Math.max(0, Math.min(24, roundedTime));
    
    // どの列かを計算
    const colWidth = rect.width / 7;
    const dayIndex = Math.min(6, Math.max(0, Math.floor((e.clientX - rect.left) / colWidth)));
    
    if (resizeState) {
      handleResizeMouseMove(finalTime);
    } else if (blockDragState) {
      handleBlockMouseMove(dayIndex, finalTime);
    } else if (isDragging && dragStartRef.current) {
      if (dayIndex === dragStartRef.current.dayIndex) {
        const startTime = Math.min(dragStartRef.current.time, finalTime);
        const endTime = Math.max(dragStartRef.current.time, finalTime) + 0.5;
        setDragState({ dayIndex, startTime, endTime: Math.min(24, endTime) });
      }
    }
  }, [resizeState, blockDragState, isDragging, hourHeight, handleResizeMouseMove, handleBlockMouseMove]);

  return (
    <div 
      ref={containerRef}
      className="grid grid-cols-7 flex-1 overflow-hidden select-none"
      onMouseUp={handleMouseUp}
      onMouseMove={handleGridMouseMove}
    >
      {weekDays.map((day, dayIndex) => {
        const dayAvailabilities = getAvailabilitiesForDay(day.date);
        const dayGoogleEvents = getGoogleEventsForDay(day.date);

        return (
          <div
            key={day.date.toISOString()}
            className={`
              relative border-r border-gray-200 last:border-r-0
              ${day.isToday ? 'bg-blue-50/30' : ''}
            `}
            onMouseDown={(e) => {
              // ブロック上でない場合のみ新規作成開始
              if ((e.target as HTMLElement).closest('.availability-block')) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const time = getTimeFromY(e.clientY, rect.top);
              handleMouseDown(dayIndex, time, e);
            }}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const time = getTimeFromY(e.clientY, rect.top);
              handleMouseMove(dayIndex, time);
            }}
          >
            {/* 時間グリッド */}
            {hours.map((hour) => {
              const overlapCount = getOverlapCount(day.date, hour);
              const totalUsers = users.length;
              // 全員が空いている時間帯を緑で表示（2人以上の場合のみ）
              const isFullOverlap = overlapCount === totalUsers && totalUsers > 1;

              return (
                <div
                  key={hour}
                  className={`
                    border-b border-gray-100 cursor-pointer
                    ${isFullOverlap ? 'bg-green-100' : ''}
                    hover:bg-gray-50
                  `}
                  style={{ height: `${hourHeight}px` }}
                  onMouseDown={(e) => {
                    const rect = e.currentTarget.parentElement?.getBoundingClientRect();
                    if (!rect) return;
                    const time = getTimeFromY(e.clientY, rect.top);
                    handleMouseDown(dayIndex, time, e);
                  }}
                  onMouseMove={(e) => {
                    const rect = e.currentTarget.parentElement?.getBoundingClientRect();
                    if (!rect) return;
                    const time = getTimeFromY(e.clientY, rect.top);
                    handleMouseMove(dayIndex, time);
                  }}
                />
              );
            })}

            {/* ドラッグ中のプレビューブロック */}
            {dragState && dragState.dayIndex === dayIndex && (
              <div
                className="absolute left-[5%] w-[90%] rounded-md pointer-events-none z-30"
                style={{
                  top: `${dragState.startTime * hourHeight}px`,
                  height: `${(dragState.endTime - dragState.startTime) * hourHeight}px`,
                  backgroundColor: `${currentUser?.color ?? '#3B82F6'}40`,
                  borderLeft: `3px solid ${currentUser?.color ?? '#3B82F6'}`,
                }}
              >
                <div className="p-1">
                  <p className="text-xs font-medium" style={{ color: currentUser?.color ?? '#3B82F6' }}>
                    {formatTime(dragState.startTime)} - {formatTime(dragState.endTime)}
                  </p>
                </div>
              </div>
            )}

            {/* Googleカレンダーイベント（背景） */}
            {dayGoogleEvents.map((event) => {
              if (event.isAllDay) {
                // 終日イベントは上部に表示
                return (
                  <div
                    key={event.id}
                    className="absolute left-[2%] w-[96%] rounded-sm pointer-events-none z-5"
                    style={{
                      top: '2px',
                      height: '20px',
                      backgroundColor: '#E5E7EB',
                      borderLeft: '3px solid #9CA3AF',
                    }}
                    title={event.summary}
                  >
                    <p className="text-[10px] text-gray-600 truncate px-1 leading-5">
                      {event.summary}
                    </p>
                  </div>
                );
              }

              // 時間指定イベント
              const eventStart = new Date(event.start);
              const eventEnd = new Date(event.end);
              const startDecimal = toDecimalHour(eventStart.getHours(), eventStart.getMinutes());
              const endDecimal = getEndDecimalHour(eventEnd, eventStart);

              return (
                <div
                  key={event.id}
                  className="absolute right-[2%] w-[40%] rounded-sm pointer-events-none z-5 opacity-60"
                  style={{
                    top: `${startDecimal * hourHeight}px`,
                    height: `${Math.max(0.5, endDecimal - startDecimal) * hourHeight}px`,
                    backgroundColor: '#FEE2E2',
                    borderLeft: '3px solid #EF4444',
                  }}
                  title={`${event.summary}\n${formatTime(startDecimal)} - ${formatTime(endDecimal)}`}
                >
                  <div className="p-1 overflow-hidden h-full">
                    <p className="text-[10px] text-red-700 font-medium truncate leading-tight">
                      {event.summary}
                    </p>
                    <p className="text-[9px] text-red-500 leading-tight">
                      {formatTime(startDecimal)}-{formatTime(endDecimal)}
                    </p>
                  </div>
                </div>
              );
            })}

            {/* 空き時間ブロック */}
            {dayAvailabilities.map((av, index) => {
              // 同じ時間帯に複数人の予定がある場合のオフセット計算
              const sameTimeSlots = dayAvailabilities.filter(
                (other) =>
                  other.startAt.getHours() === av.startAt.getHours() &&
                  other.id !== av.id
              );
              const slotIndex = dayAvailabilities
                .filter((other) => other.startAt <= av.startAt)
                .filter(
                  (other) =>
                    other.startAt.getHours() === av.startAt.getHours()
                )
                .indexOf(av);

              // 自分のブロックかどうか
              const isOwnBlock = av.userId === currentUser?.id;

              return (
                <AvailabilityBlock
                  key={av.id}
                  availability={av}
                  color={getUserColor(av.userId)}
                  userName={users.find((u) => u.id === av.userId)?.displayName ?? '不明'}
                  hourHeight={hourHeight}
                  offsetIndex={slotIndex}
                  totalInSlot={sameTimeSlots.length + 1}
                  isOwnBlock={isOwnBlock}
                  onDelete={isOwnBlock ? onDeleteAvailability : undefined}
                  onDragStart={isOwnBlock ? handleBlockDragStart : undefined}
                  onResizeStart={isOwnBlock ? handleResizeStart : undefined}
                  onSelect={isOwnBlock ? setSelectedBlockId : undefined}
                  isDragging={blockDragState?.availabilityId === av.id}
                  isResizing={resizeState?.availabilityId === av.id}
                  isSelected={selectedBlockId === av.id}
                />
              );
            })}

            {/* リサイズ中のプレビュー */}
            {resizeState && resizeState.dayIndex === dayIndex && (
              <div
                className="absolute left-[5%] w-[90%] rounded-md pointer-events-none border-2 border-dashed"
                style={{
                  top: `${resizeState.currentStartTime * hourHeight}px`,
                  height: `${(resizeState.currentEndTime - resizeState.currentStartTime) * hourHeight}px`,
                  backgroundColor: `${currentUser?.color ?? '#3B82F6'}30`,
                  borderColor: currentUser?.color ?? '#3B82F6',
                }}
              >
                <div className="p-1">
                  <p className="text-xs font-medium" style={{ color: currentUser?.color ?? '#3B82F6' }}>
                    {formatTime(resizeState.currentStartTime)} - {formatTime(resizeState.currentEndTime)}
                  </p>
                </div>
              </div>
            )}

            {/* ブロック移動中のプレビュー */}
            {blockDragState && blockDragState.currentDayIndex === dayIndex && (
              <div
                className="absolute left-[5%] w-[90%] rounded-md pointer-events-none border-2 border-dashed"
                style={{
                  top: `${blockDragState.currentStartTime * hourHeight}px`,
                  height: `${blockDragState.duration * hourHeight}px`,
                  backgroundColor: `${currentUser?.color ?? '#3B82F6'}30`,
                  borderColor: currentUser?.color ?? '#3B82F6',
                }}
              >
                <div className="p-1">
                  <p className="text-xs font-medium" style={{ color: currentUser?.color ?? '#3B82F6' }}>
                    {formatTime(blockDragState.currentStartTime)} - {formatTime(blockDragState.currentStartTime + blockDragState.duration)}
                  </p>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
