"use client";

import { useSession, signIn } from "next-auth/react";
import { useState, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";

export function Header() {
  const { data: session, status } = useSession();
  const [displayName, setDisplayName] = useState<string | null>(null);

  // カスタム表示名を読み込み
  useEffect(() => {
    if (session) {
      const savedName = localStorage.getItem("calmatch_display_name");
      setDisplayName(savedName || session.user?.name || null);
    }
  }, [session]);

  // ストレージの変更を監視（別タブで変更された場合も反映）
  useEffect(() => {
    const handleStorageChange = () => {
      const savedName = localStorage.getItem("calmatch_display_name");
      if (session) {
        setDisplayName(savedName || session.user?.name || null);
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, [session]);

  return (
    <header className="bg-white border-b border-gray-100 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-gray-900">
          CalMatch
        </Link>

        <nav className="flex items-center gap-4">
          {status === "loading" ? (
            <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse" />
          ) : session ? (
            <div className="flex items-center gap-4">
              <Link
                href="/events/new"
                className="bg-gray-900 text-white px-4 py-2 rounded-lg hover:bg-gray-800 transition text-sm font-medium"
              >
                新しいイベントを作成
              </Link>
              <div className="flex items-center gap-3">
                <Link
                  href="/account"
                  className="flex items-center gap-2 hover:opacity-80 transition"
                  title="アカウント設定"
                >
                  {session.user?.image && (
                    <Image
                      src={session.user.image}
                      alt={displayName || "ユーザー"}
                      width={32}
                      height={32}
                      className="rounded-full"
                    />
                  )}
                  <span className="text-sm text-gray-600">
                    {displayName}
                  </span>
                </Link>
              </div>
            </div>
          ) : (
            <button
              onClick={() => signIn("google")}
              className="flex items-center gap-2 bg-white border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 transition text-sm font-medium"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Googleでログイン
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
