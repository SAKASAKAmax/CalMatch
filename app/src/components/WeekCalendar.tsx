/**
 * WeekCalendar - 週カレンダーのルートコンポーネント
 * 
 * 責務:
 * - カレンダー全体のレイアウト管理
 * - 慣性スクロールによる日付ナビゲーション
 * - 各サブコンポーネントの統合
 * - Googleカレンダーイベントの取得・表示
 */
'use client';

import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import CalendarHeader from './CalendarHeader';
import TimeAxis from './TimeAxis';
import WeekGrid from './WeekGrid';
import UserLegend from './UserLegend';
import { User, Availability, GoogleCalendarEvent } from '@/types';
import { getWeekDays } from '@/utils/dateUtils';

interface WeekCalendarProps {
  users: User[];
  availabilities: Availability[];
  currentUser?: User; // Phase 3: 現在操作中のユーザー
  showLegend?: boolean; // 下部の凡例を表示するか
  showGoogleCalendar?: boolean; // Googleカレンダーを表示するか
  onAddAvailability?: (availability: Availability) => void;
  onUpdateAvailability?: (id: string, updates: Partial<Availability>) => void;
  onDeleteAvailability?: (id: string) => void;
}

export default function WeekCalendar({ 
  users, 
  availabilities,
  currentUser,
  showLegend = true,
  showGoogleCalendar = true,
  onAddAvailability,
  onUpdateAvailability,
  onDeleteAvailability,
}: WeekCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [scrollOffset, setScrollOffset] = useState(0);
  const [googleEvents, setGoogleEvents] = useState<GoogleCalendarEvent[]>([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);
  const hourHeight = 48;
  const containerRef = useRef<HTMLDivElement>(null);
  
  // 慣性スクロール用
  const velocityRef = useRef(0);
  const positionRef = useRef(0);
  const lastTimeRef = useRef(0);
  const lastDeltaRef = useRef(0);
  const animationFrameRef = useRef<number | null>(null);
  const isScrollingRef = useRef(false);
  const scrollTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const weekDays = useMemo(() => getWeekDays(currentDate), [currentDate]);

  // Googleカレンダーイベントの取得
  useEffect(() => {
    if (!showGoogleCalendar) return;

    const fetchGoogleEvents = async () => {
      try {
        // ローカルストレージから選択済みカレンダーを取得
        const savedCalendars = localStorage.getItem("calmatch_selected_calendars");
        if (!savedCalendars) return;

        const calendarIds = JSON.parse(savedCalendars) as string[];
        if (calendarIds.length === 0) return;

        setIsLoadingEvents(true);

        // 週の開始と終了日を計算
        const weekStart = new Date(weekDays[0].date);
        weekStart.setHours(0, 0, 0, 0);
        const weekEnd = new Date(weekDays[weekDays.length - 1].date);
        weekEnd.setHours(23, 59, 59, 999);

        const params = new URLSearchParams({
          action: "events",
          calendarIds: calendarIds.join(","),
          timeMin: weekStart.toISOString(),
          timeMax: weekEnd.toISOString(),
        });

        const res = await fetch(`/api/calendar?${params}`);
        if (!res.ok) {
          console.error("Googleカレンダーイベントの取得に失敗");
          return;
        }

        const data = await res.json();
        setGoogleEvents(data.events || []);
      } catch (error) {
        console.error("Googleカレンダーエラー:", error);
      } finally {
        setIsLoadingEvents(false);
      }
    };

    fetchGoogleEvents();
    
    // ストレージ変更を監視（アカウント設定でカレンダーが変更された場合）
    const handleStorageChange = () => {
      fetchGoogleEvents();
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [showGoogleCalendar, weekDays]);

  // 1日分のスクロール幅（ピクセル）
  const dayWidth = 120;
  // 1日分のパーセント
  const dayPercent = 14.28;

  const handlePrevWeek = useCallback(() => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() - 7);
      return newDate;
    });
  }, []);

  const handleNextWeek = useCallback(() => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setDate(newDate.getDate() + 7);
      return newDate;
    });
  }, []);

  const handleToday = () => {
    setCurrentDate(new Date());
    positionRef.current = 0;
    velocityRef.current = 0;
    setScrollOffset(0);
  };

  // 慣性アニメーション
  const runInertia = useCallback(() => {
    const friction = 0.92; // 摩擦係数
    const minVelocity = 0.5;
    
    const animate = () => {
      velocityRef.current *= friction;
      positionRef.current += velocityRef.current;
      
      // 日付の境界チェック
      while (positionRef.current >= dayWidth) {
        positionRef.current -= dayWidth;
        setCurrentDate(prev => {
          const newDate = new Date(prev);
          newDate.setDate(newDate.getDate() + 1);
          return newDate;
        });
      }
      while (positionRef.current <= -dayWidth) {
        positionRef.current += dayWidth;
        setCurrentDate(prev => {
          const newDate = new Date(prev);
          newDate.setDate(newDate.getDate() - 1);
          return newDate;
        });
      }
      
      // オフセットを更新
      const offsetPercent = (positionRef.current / dayWidth) * dayPercent;
      setScrollOffset(offsetPercent);
      
      // 速度が十分小さくなったら停止
      if (Math.abs(velocityRef.current) < minVelocity) {
        animationFrameRef.current = null;
        return;
      }
      
      animationFrameRef.current = requestAnimationFrame(animate);
    };
    
    animationFrameRef.current = requestAnimationFrame(animate);
  }, [dayWidth, dayPercent]);

  // ホイールイベント
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        
        // 進行中のアニメーションをキャンセル
        if (animationFrameRef.current) {
          cancelAnimationFrame(animationFrameRef.current);
          animationFrameRef.current = null;
        }
        
        const delta = e.shiftKey ? e.deltaY : e.deltaX;
        const now = performance.now();
        
        // 速度を計算
        if (lastTimeRef.current > 0) {
          const dt = now - lastTimeRef.current;
          if (dt > 0 && dt < 100) {
            velocityRef.current = delta * 0.8;
          }
        }
        lastTimeRef.current = now;
        lastDeltaRef.current = delta;
        
        // 位置を更新
        positionRef.current += delta;
        
        // 日付の境界チェック
        while (positionRef.current >= dayWidth) {
          positionRef.current -= dayWidth;
          setCurrentDate(prev => {
            const newDate = new Date(prev);
            newDate.setDate(newDate.getDate() + 1);
            return newDate;
          });
        }
        while (positionRef.current <= -dayWidth) {
          positionRef.current += dayWidth;
          setCurrentDate(prev => {
            const newDate = new Date(prev);
            newDate.setDate(newDate.getDate() - 1);
            return newDate;
          });
        }
        
        // オフセットを更新
        const offsetPercent = (positionRef.current / dayWidth) * dayPercent;
        setScrollOffset(offsetPercent);
        
        // スクロール中フラグ
        isScrollingRef.current = true;
        
        // スクロール終了検知
        if (scrollTimeoutRef.current) {
          clearTimeout(scrollTimeoutRef.current);
        }
        scrollTimeoutRef.current = setTimeout(() => {
          isScrollingRef.current = false;
          lastTimeRef.current = 0;
          runInertia();
        }, 50);
      }
    };

    container.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheel);
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [runInertia, dayWidth, dayPercent]);

  return (
    <div ref={containerRef} className="h-screen flex flex-col bg-gray-50">
      {/* ヘッダー */}
      <CalendarHeader
        weekDays={weekDays}
        onPrevWeek={handlePrevWeek}
        onNextWeek={handleNextWeek}
        onToday={handleToday}
        scrollOffset={scrollOffset}
      />

      {/* カレンダー本体 */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <div className="flex" style={{ height: `${hourHeight * 24}px` }}>
          {/* 時間軸 */}
          <div className="w-[60px] flex-shrink-0 border-r border-gray-200 bg-white">
            <TimeAxis hourHeight={hourHeight} />
          </div>

          {/* 週グリッド */}
          <div 
            className="flex-1 relative"
            style={{ 
              transform: `translateX(${-scrollOffset}%)`,
            }} 
          >
            <WeekGrid
              weekDays={weekDays}
              users={users}
              availabilities={availabilities}
              hourHeight={hourHeight}
              currentUser={currentUser}
              googleEvents={googleEvents}
              onAddAvailability={onAddAvailability}
              onUpdateAvailability={onUpdateAvailability}
              onDeleteAvailability={onDeleteAvailability}
            />
          </div>
        </div>
      </div>

      {/* ユーザー凡例（サイドバーがない場合のみ表示） */}
      {showLegend && <UserLegend users={users} />}
    </div>
  );
}
