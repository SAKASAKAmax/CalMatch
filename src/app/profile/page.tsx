import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Calendar, LogOut, User } from 'lucide-react'

export default async function ProfilePage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return redirect('/login')
    }

    return (
        <div className="min-h-screen flex flex-col items-center justify-center p-8 relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute top-[10%] left-[20%] w-[300px] h-[300px] bg-[var(--primary)] rounded-full blur-[100px] opacity-10" />
            <div className="absolute bottom-[10%] right-[20%] w-[300px] h-[300px] bg-[var(--secondary)] rounded-full blur-[100px] opacity-10" />

            <div className="glass-panel p-8 rounded-2xl w-full max-w-2xl border border-[var(--glass-border)] relative z-10">
                <div className="flex items-center justify-between mb-8 border-b border-[rgba(255,255,255,0.1)] pb-4">
                    <h1 className="text-2xl font-bold flex items-center gap-3">
                        <User className="text-[var(--secondary)]" />
                        Profile
                    </h1>
                    <form action="/auth/signout" method="post">
                        <button className="text-sm text-gray-400 hover:text-white flex items-center gap-1 transition-colors">
                            <LogOut className="w-4 h-4" /> Sign Out
                        </button>
                    </form>
                </div>

                <div className="space-y-6">
                    <div className="flex items-center gap-4">
                        {user.user_metadata.avatar_url ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={user.user_metadata.avatar_url}
                                alt="Avatar"
                                className="w-20 h-20 rounded-full border-2 border-[var(--primary)] shadow-[0_0_15px_rgba(138,43,226,0.3)]"
                            />
                        ) : (
                            <div className="w-20 h-20 rounded-full bg-[rgba(255,255,255,0.1)] flex items-center justify-center">
                                <User className="w-10 h-10 text-gray-400" />
                            </div>
                        )}

                        <div>
                            <h2 className="text-xl font-bold">{user.user_metadata.full_name || 'User'}</h2>
                            <p className="text-gray-400">{user.email}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-8">
                        <div className="glass p-4 rounded-xl border border-[var(--glass-border)]">
                            <div className="flex items-center gap-2 mb-2 text-[var(--success)]">
                                <Calendar className="w-5 h-5" />
                                <span className="font-semibold">Calendar Connected</span>
                            </div>
                            <p className="text-sm text-gray-400">Google Calendar is synced.</p>
                        </div>

                        <div className="glass p-4 rounded-xl border border-[var(--glass-border)] opacity-50">
                            <div className="flex items-center gap-2 mb-2 text-gray-400">
                                <span className="font-semibold">Upcoming Events</span>
                            </div>
                            <p className="text-sm text-gray-400">0 Scheduled</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
