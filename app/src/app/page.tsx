"use client";

import { useSession } from "next-auth/react";
import { Header } from "@/components/Header";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Schedule } from "@/types";

interface ScheduleWithRole extends Schedule {
  role?: 'owner' | 'participant';
}

export default function Home() {
  const { data: session, status } = useSession();
  const [schedules, setSchedules] = useState<ScheduleWithRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // スケジュール一覧を取得
  useEffect(() => {
    const fetchSchedules = async () => {
      try {
        // ログインユーザーのメールでフィルタリング
        const url = session?.user?.email 
          ? `/api/schedules?email=${encodeURIComponent(session.user.email)}`
          : "/api/schedules";
        
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          setSchedules(data);
        }
      } catch (error) {
        console.error("Failed to fetch schedules:", error);
      } finally {
        setIsLoading(false);
      }
    };

    if (status !== "loading") {
      fetchSchedules();
    }
  }, [session, status]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* ヒーローセクション */}
        <section className="text-center mb-16">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            チームの空き時間を
            <br />
            <span className="text-blue-600">簡単に調整</span>
          </h1>
          <p className="text-lg text-gray-600 mb-8">
            複数人のスケジュールを視覚的に比較して、
            <br />
            最適な日程を見つけましょう
          </p>
          <Link
            href="/events/new"
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-8 py-4 rounded-xl hover:bg-blue-700 transition text-lg font-semibold shadow-lg hover:shadow-xl"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            新しい日程調整を作成
          </Link>
        </section>

        {/* 使い方 */}
        <section className="mb-16">
          <h2 className="text-2xl font-bold text-gray-800 text-center mb-8">
            使い方
          </h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold mb-4">
                1
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">
                イベントを作成
              </h3>
              <p className="text-gray-600 text-sm">
                日程調整したいイベントを作成し、共有リンクを発行します
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold mb-4">
                2
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">
                空き時間を登録
              </h3>
              <p className="text-gray-600 text-sm">
                参加者がそれぞれカレンダー上で空き時間をドラッグで登録します
              </p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
              <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-xl font-bold mb-4">
                3
              </div>
              <h3 className="font-semibold text-gray-800 mb-2">
                最適な日程を確認
              </h3>
              <p className="text-gray-600 text-sm">
                重なっている時間帯が緑色でハイライトされ、最適な日程が一目でわかります
              </p>
            </div>
          </div>
        </section>

        {/* 最近のイベント（ログイン時） */}
        {status === "authenticated" && (
          <section>
            <h2 className="text-2xl font-bold text-gray-800 mb-6">
              あなたのイベント
            </h2>
            {isLoading ? (
              <div className="text-center py-8 text-gray-500">読み込み中...</div>
            ) : schedules.length === 0 ? (
              <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
                <p className="text-gray-500 mb-4">
                  まだイベントがありません
                </p>
                <Link
                  href="/events/new"
                  className="text-blue-600 hover:underline font-medium"
                >
                  最初のイベントを作成する →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {schedules.map((schedule) => (
                  <Link
                    key={schedule.id}
                    href={`/events/${schedule.id}`}
                    className="block bg-white rounded-xl border border-gray-200 p-4 hover:border-blue-300 hover:shadow-sm transition"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-800">
                            {schedule.title}
                          </h3>
                          {schedule.role === 'owner' && (
                            <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full">
                              作成者
                            </span>
                          )}
                          {schedule.role === 'participant' && (
                            <span className="text-xs bg-green-100 text-green-600 px-2 py-0.5 rounded-full">
                              参加中
                            </span>
                          )}
                        </div>
                        {schedule.description && (
                          <p className="text-sm text-gray-500 mt-1">
                            {schedule.description}
                          </p>
                        )}
                        <p className="text-xs text-gray-400 mt-1">
                          作成者: {schedule.ownerName}
                        </p>
                      </div>
                      <svg
                        className="w-5 h-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
