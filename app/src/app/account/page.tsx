"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { GoogleCalendar } from "@/types";

export default function AccountPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  
  // カレンダー関連
  const [calendars, setCalendars] = useState<GoogleCalendar[]>([]);
  const [selectedCalendarIds, setSelectedCalendarIds] = useState<string[]>([]);
  const [isLoadingCalendars, setIsLoadingCalendars] = useState(false);
  const [calendarError, setCalendarError] = useState("");

  // 初期化
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
      return;
    }

    // セッションエラーがある場合は再ログインを促す
    if (session?.error === "RefreshAccessTokenError" || session?.error === "NoRefreshToken") {
      setCalendarError("セッションの有効期限が切れました。再度ログインしてください。");
      return;
    }

    // ローカルに保存された表示名を読み込み
    const savedName = localStorage.getItem("calmatch_display_name");
    if (savedName) {
      setDisplayName(savedName);
    } else if (session?.user?.name) {
      setDisplayName(session.user.name);
    }

    // 選択済みカレンダーを読み込み
    const savedCalendars = localStorage.getItem("calmatch_selected_calendars");
    if (savedCalendars) {
      setSelectedCalendarIds(JSON.parse(savedCalendars));
    }
  }, [session, status, router]);

  // カレンダー一覧を取得
  const fetchCalendars = async () => {
    setIsLoadingCalendars(true);
    setCalendarError("");
    
    try {
      const res = await fetch("/api/calendar?action=list");
      const data = await res.json();
      
      if (!res.ok) {
        console.error("API Error:", data);
        throw new Error(data.error || "カレンダーの取得に失敗しました");
      }
      
      setCalendars(data.calendars);
      
      // 初回は選択済みのカレンダーがない場合、自分がオーナーのカレンダーのみを選択
      if (selectedCalendarIds.length === 0) {
        const ownedCalendarIds = data.calendars
          .filter((c: GoogleCalendar) => c.accessRole === 'owner')
          .map((c: GoogleCalendar) => c.id);
        setSelectedCalendarIds(ownedCalendarIds);
        localStorage.setItem("calmatch_selected_calendars", JSON.stringify(ownedCalendarIds));
      }
    } catch (error) {
      console.error("カレンダー取得エラー:", error);
      setCalendarError(error instanceof Error ? error.message : "カレンダーの取得に失敗しました。再度ログインしてください。");
    } finally {
      setIsLoadingCalendars(false);
    }
  };

  // カレンダー選択の切り替え
  const toggleCalendar = (calendarId: string) => {
    setSelectedCalendarIds(prev => {
      const newIds = prev.includes(calendarId)
        ? prev.filter(id => id !== calendarId)
        : [...prev, calendarId];
      
      // ローカルストレージに保存
      localStorage.setItem("calmatch_selected_calendars", JSON.stringify(newIds));
      window.dispatchEvent(new Event("storage"));
      
      return newIds;
    });
  };

  const handleSave = () => {
    if (!displayName.trim()) {
      setSaveMessage("表示名を入力してください");
      return;
    }

    setIsSaving(true);
    
    // ローカルストレージに保存
    localStorage.setItem("calmatch_display_name", displayName.trim());
    
    // 他のコンポーネントに変更を通知（同一タブ用）
    window.dispatchEvent(new Event("storage"));
    
    setSaveMessage("保存しました！");
    setIsSaving(false);

    // メッセージを3秒後に消す
    setTimeout(() => setSaveMessage(""), 3000);
  };

  const handleReset = () => {
    if (session?.user?.name) {
      setDisplayName(session.user.name);
      localStorage.removeItem("calmatch_display_name");
      
      // 他のコンポーネントに変更を通知（同一タブ用）
      window.dispatchEvent(new Event("storage"));
      
      setSaveMessage("Googleアカウント名にリセットしました");
      setTimeout(() => setSaveMessage(""), 3000);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-gray-500">読み込み中...</div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white border-b border-gray-100 px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-gray-900">
            CalMatch
          </Link>
          <Link
            href="/"
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            ← トップに戻る
          </Link>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-2xl font-bold text-gray-800 mb-8">
          アカウント設定
        </h1>

        {/* Googleアカウント情報 */}
        <section className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            連携中のGoogleアカウント
          </h2>
          <div className="flex items-center gap-4">
            {session.user?.image && (
              <Image
                src={session.user.image}
                alt="プロフィール画像"
                width={48}
                height={48}
                className="rounded-full"
              />
            )}
            <div>
              <p className="font-medium text-gray-800">
                {session.user?.name}
              </p>
              <p className="text-sm text-gray-500">
                {session.user?.email}
              </p>
            </div>
          </div>
        </section>

        {/* 表示名設定 */}
        <section className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            表示名
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            イベントやカレンダーで他の参加者に表示される名前です。
            Googleアカウント名とは別の名前を設定できます。
          </p>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 mb-1">
                表示名
              </label>
              <input
                type="text"
                id="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="表示名を入力"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                maxLength={50}
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 disabled:bg-gray-400 transition"
              >
                {isSaving ? "保存中..." : "保存"}
              </button>
              <button
                onClick={handleReset}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition"
              >
                Googleアカウント名にリセット
              </button>
            </div>

            {saveMessage && (
              <p className="text-sm text-green-600">{saveMessage}</p>
            )}
          </div>
        </section>

        {/* Googleカレンダー連携 */}
        <section className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            Googleカレンダー連携
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            日程調整画面であなたのGoogleカレンダーの予定を背景に表示できます。
          </p>

          {calendars.length === 0 ? (
            <button
              onClick={fetchCalendars}
              disabled={isLoadingCalendars}
              className="px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800 disabled:bg-gray-400 transition flex items-center gap-2"
            >
              {isLoadingCalendars ? (
                <>
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  読み込み中...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  カレンダーを読み込む
                </>
              )}
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-gray-600">
                表示するカレンダーを選択してください：
              </p>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {calendars.map((calendar) => (
                  <label
                    key={calendar.id}
                    className="flex items-center gap-3 p-2 rounded-md hover:bg-gray-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedCalendarIds.includes(calendar.id)}
                      onChange={() => toggleCalendar(calendar.id)}
                      className="w-4 h-4 rounded"
                    />
                    <div
                      className="w-3 h-3 rounded-full flex-shrink-0"
                      style={{ backgroundColor: calendar.backgroundColor }}
                    />
                    <span className="text-sm text-gray-700">
                      {calendar.summary}
                      {calendar.primary && (
                        <span className="text-xs text-gray-400 ml-1">(メイン)</span>
                      )}
                    </span>
                  </label>
                ))}
              </div>
              <button
                onClick={fetchCalendars}
                className="text-sm text-gray-600 hover:text-gray-800"
              >
                カレンダー一覧を更新
              </button>
            </div>
          )}

          {calendarError && (
            <p className="text-sm text-red-500 mt-2">{calendarError}</p>
          )}
        </section>

        {/* ログアウト */}
        <section className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">
            ログアウト
          </h2>
          <p className="text-sm text-gray-600 mb-4">
            ログアウトしても、作成したイベントや参加情報は保持されます。
          </p>
          <button
            onClick={() => signOut({ callbackUrl: "/" })}
            className="px-4 py-2 border border-gray-300 text-gray-600 rounded-md hover:bg-gray-50 transition"
          >
            ログアウト
          </button>
        </section>
      </main>
    </div>
  );
}
