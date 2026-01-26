import Link from "next/link";
import { ArrowRight, Calendar, Sparkles } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] bg-[var(--primary)] rounded-full blur-[120px] opacity-20 animate-pulse" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[500px] h-[500px] bg-[var(--secondary)] rounded-full blur-[120px] opacity-20" />

      <main className="z-10 flex flex-col items-center text-center max-w-4xl w-full">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full glass mb-8 border border-[var(--primary)] shadow-[0_0_20px_rgba(138,43,226,0.2)]">
          <Sparkles className="w-4 h-4 text-[var(--secondary)]" />
          <span className="text-sm font-medium text-gray-300">AI-Powered Scheduling</span>
        </div>

        <h1 className="text-6xl sm:text-7xl font-bold mb-6 tracking-tight">
          Scheduling, but make it a <span className="title-gradient">Vibe.</span>
        </h1>

        <p className="text-xl text-gray-400 mb-10 max-w-2xl leading-relaxed">
          Coordinate with your team, clients, or friends without the headache.
          Natural language inputs, instant overlaps, and zero friction.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
          <Link href="/dashboard">
            <button className="btn-primary flex items-center justify-center gap-2 group text-lg px-8 py-4">
              Create Event
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </Link>

          <Link href="/dashboard">
            <button className="px-8 py-4 rounded-lg glass hover:bg-[rgba(255,255,255,0.05)] transition-colors text-lg font-medium flex items-center justify-center gap-2">
              <Calendar className="w-5 h-5 text-gray-400" />
              View Demo
            </button>
          </Link>
        </div>

        {/* Mock Graphic or Feature Grid */}
        <div className="mt-20 w-full grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { title: "Smart Input", desc: "Just say 'Next Tuesday after 2pm'" },
            { title: "Instant Sync", desc: "Google Calendar Integration" },
            { title: "Overlap Magic", desc: "See common free time instantly" }
          ].map((feature, i) => (
            <div key={i} className="glass-panel p-6 rounded-xl flex flex-col items-start hover:border-[var(--secondary)] transition-colors duration-300">
              <div className="w-10 h-10 rounded bg-[var(--card-bg)] flex items-center justify-center mb-4 border border-[var(--card-border)]">
                <Sparkles className="w-5 h-5 text-[var(--accent)]" />
              </div>
              <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
              <p className="text-gray-400 text-sm">{feature.desc}</p>
            </div>
          ))}
        </div>
      </main>

      <footer className="absolute bottom-8 text-sm text-gray-600">
        <p>© 2026 CalMatch. Designed for efficiency.</p>
      </footer>
    </div>
  );
}
