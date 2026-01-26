import Link from "next/link";
import { Calendar } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-[#fafafa]">
      <main className="z-10 flex flex-col items-center text-center max-w-2xl w-full">
        <div className="mb-12">
          <h1 className="text-5xl font-bold mb-4 text-[#37352f]">
            CalMatch
          </h1>
          <p className="text-lg text-[#9b9b9b] mb-8">
            日程調整をシンプルに
          </p>
        </div>

        <Link href="/events/new" className="w-full max-w-md">
          <button className="w-full bg-[#37352f] text-white font-semibold py-4 px-8 rounded-lg hover:bg-[#2f2d29] transition-colors flex items-center justify-center gap-3 text-lg">
            <Calendar className="w-6 h-6" />
            新しいイベントを作成
          </button>
        </Link>

        <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
          {[
            { title: "簡単な設定", desc: "タイトルと期限を設定するだけ" },
            { title: "リンク共有", desc: "生成されたリンクを共有" },
            { title: "空き時間登録", desc: "ドラッグで簡単に登録" }
          ].map((feature, i) => (
            <div key={i} className="bg-white p-6 rounded-lg border border-[#e0e0e0]">
              <h3 className="text-base font-bold mb-2 text-[#37352f]">{feature.title}</h3>
              <p className="text-sm text-[#9b9b9b]">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
