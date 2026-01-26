import Link from "next/link";
import { Calendar, Users, Clock } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fafafa] to-white">
      <div className="max-w-6xl mx-auto px-6 py-20">
        {/* Hero */}
        <div className="text-center mb-16">
          <div className="inline-block mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-[#1d9bf0] to-[#0f7dc4] rounded-2xl flex items-center justify-center shadow-lg">
              <Calendar className="w-8 h-8 text-white" strokeWidth={2} />
            </div>
          </div>
          <h1 className="text-5xl font-bold mb-4 tracking-tight">
            CalMatch
          </h1>
          <p className="text-xl text-[var(--color-text-secondary)] mb-10 max-w-2xl mx-auto">
            チームの予定を簡単に調整。<br />ドラッグして空き時間を共有するだけ。
          </p>
          <Link href="/events/new">
            <button className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] text-white font-semibold px-8 py-4 rounded-xl shadow-lg hover:shadow-xl transition-all text-lg inline-flex items-center gap-3 group">
              <Calendar className="w-5 h-5 group-hover:scale-110 transition-transform" />
              新しいイベントを作成
            </button>
          </Link>
        </div>

        {/* Features */}
        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow border border-[var(--color-border)]">
            <div className="w-12 h-12 bg-[#e8f5fe] rounded-xl flex items-center justify-center mb-4">
              <Clock className="w-6 h-6 text-[var(--color-primary)]" strokeWidth={2} />
            </div>
            <h3 className="text-lg font-semibold mb-2">簡単設定</h3>
            <p className="text-[var(--color-text-secondary)] text-sm leading-relaxed">
              タイトルと期限を設定するだけ。3ステップで完了します。
            </p>
          </div>
          <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow border border-[var(--color-border)]">
            <div className="w-12 h-12 bg-[#e8f5fe] rounded-xl flex items-center justify-center mb-4">
              <Users className="w-6 h-6 text-[var(--color-primary)]" strokeWidth={2} />
            </div>
            <h3 className="text-lg font-semibold mb-2">リンク共有</h3>
            <p className="text-[var(--color-text-secondary)] text-sm leading-relaxed">
              生成されたリンクを送るだけ。ログイン不要で誰でも参加可能。
            </p>
          </div>
          <div className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-md transition-shadow border border-[var(--color-border)]">
            <div className="w-12 h-12 bg-[#e8f5fe] rounded-xl flex items-center justify-center mb-4">
              <Calendar className="w-6 h-6 text-[var(--color-primary)]" strokeWidth={2} />
            </div>
            <h3 className="text-lg font-semibold mb-2">視覚的に把握</h3>
            <p className="text-[var(--color-text-secondary)] text-sm leading-relaxed">
              全員の空き時間を一目で確認。最適な時間帯がすぐわかります。
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
