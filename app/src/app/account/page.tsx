"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";

export default function AccountPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [displayName, setDisplayName] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  // 初期化
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
      return;
    }

    // ローカルに保存された表示名を読み込み
    const savedName = localStorage.getItem("calmatch_display_name");
    if (savedName) {
      setDisplayName(savedName);
    } else if (session?.user?.name) {
      setDisplayName(session.user.name);
    }
  }, [session, status, router]);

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
      <header className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <Link href="/" className="text-xl font-bold text-gray-800">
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
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 transition"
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
            className="px-4 py-2 border border-red-300 text-red-600 rounded-md hover:bg-red-50 transition"
          >
            ログアウト
          </button>
        </section>
      </main>
    </div>
  );
}
