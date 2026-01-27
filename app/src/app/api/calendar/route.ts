/**
 * Googleカレンダー API
 * 
 * GET: ユーザーのカレンダー一覧と予定を取得
 */
import { NextResponse } from 'next/server';
import { auth } from '@/auth';

// カレンダー一覧を取得
async function fetchCalendarList(accessToken: string) {
  console.log("Fetching calendar list with token:", accessToken?.substring(0, 20) + "...");
  
  const res = await fetch(
    'https://www.googleapis.com/calendar/v3/users/me/calendarList',
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
  
  if (!res.ok) {
    const errorText = await res.text();
    console.error('カレンダー一覧取得エラー:', res.status, errorText);
    throw new Error(`カレンダー一覧の取得に失敗しました: ${res.status}`);
  }
  
  return res.json();
}

// 特定のカレンダーの予定を取得
async function fetchCalendarEvents(
  accessToken: string,
  calendarId: string,
  timeMin: string,
  timeMax: string
) {
  const params = new URLSearchParams({
    timeMin,
    timeMax,
    singleEvents: 'true',
    orderBy: 'startTime',
    maxResults: '100',
  });
  
  const res = await fetch(
    `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events?${params}`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
  
  if (!res.ok) {
    console.error(`カレンダー ${calendarId} の取得に失敗:`, await res.text());
    return { items: [] };
  }
  
  return res.json();
}

export async function GET(request: Request) {
  try {
    const session = await auth();
    
    console.log("Session check:", {
      hasSession: !!session,
      hasAccessToken: !!session?.accessToken,
      user: session?.user?.email,
    });
    
    if (!session?.accessToken) {
      return NextResponse.json(
        { error: '認証が必要です。再度ログインしてください。' },
        { status: 401 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const action = searchParams.get('action') || 'list';
    
    if (action === 'list') {
      // カレンダー一覧を取得
      const data = await fetchCalendarList(session.accessToken);
      
      // 必要な情報だけ返す
      const calendars = data.items?.map((cal: any) => ({
        id: cal.id,
        summary: cal.summary,
        description: cal.description,
        backgroundColor: cal.backgroundColor,
        foregroundColor: cal.foregroundColor,
        primary: cal.primary || false,
        selected: cal.selected || false,
        accessRole: cal.accessRole, // 'owner', 'writer', 'reader', 'freeBusyReader'
      })) || [];
      
      return NextResponse.json({ calendars });
    }
    
    if (action === 'events') {
      // 予定を取得
      const calendarIds = searchParams.get('calendarIds')?.split(',') || [];
      const timeMin = searchParams.get('timeMin') || new Date().toISOString();
      const timeMax = searchParams.get('timeMax') || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();
      
      if (calendarIds.length === 0) {
        return NextResponse.json({ events: [] });
      }
      
      // 各カレンダーの予定を並列取得
      const eventsPromises = calendarIds.map(id =>
        fetchCalendarEvents(session.accessToken!, id, timeMin, timeMax)
      );
      
      const results = await Promise.all(eventsPromises);
      
      // 全予定をマージ
      const allEvents: any[] = [];
      results.forEach((result, index) => {
        const calendarId = calendarIds[index];
        result.items?.forEach((event: any) => {
          // 終日イベントと時間指定イベントを区別
          const start = event.start?.dateTime || event.start?.date;
          const end = event.end?.dateTime || event.end?.date;
          const isAllDay = !event.start?.dateTime;
          
          allEvents.push({
            id: event.id,
            calendarId,
            summary: event.summary || '(タイトルなし)',
            start,
            end,
            isAllDay,
            htmlLink: event.htmlLink,
          });
        });
      });
      
      // 開始時間でソート
      allEvents.sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
      
      return NextResponse.json({ events: allEvents });
    }
    
    return NextResponse.json({ error: '不明なアクション' }, { status: 400 });
  } catch (error) {
    console.error('Googleカレンダー API エラー:', error);
    const errorMessage = error instanceof Error ? error.message : 'カレンダーの取得に失敗しました';
    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
