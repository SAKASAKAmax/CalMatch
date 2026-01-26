'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Calendar, Plus, Settings, User } from 'lucide-react';
import clsx from 'clsx';

export default function Sidebar() {
    const pathname = usePathname();

    const links = [
        { href: '/dashboard', label: 'Calendar', icon: Calendar },
        { href: '/events/new', label: 'New Request', icon: Plus },
        { href: '/profile', label: 'Profile', icon: User },
    ];

    return (
        <aside className="border-r border-[var(--border-primary)] bg-[var(--bg-secondary)] h-screen p-4 flex flex-col">
            <div className="flex items-center gap-3 mb-8 pl-2">
                <div className="w-6 h-6 bg-[var(--fg-primary)] rounded-md flex items-center justify-center text-[var(--bg-primary)] font-bold text-xs">
                    C
                </div>
                <span className="font-semibold text-sm">CalMatch</span>
            </div>

            <nav className="flex-1 space-y-1">
                {links.map((link) => {
                    const isActive = pathname === link.href;
                    return (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={clsx(
                                "flex items-center gap-3 px-3 py-1.5 rounded-md text-sm transition-colors",
                                isActive
                                    ? "bg-[rgba(0,0,0,0.05)] font-medium text-[var(--fg-primary)]"
                                    : "text-[var(--fg-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg-primary)]"
                            )}
                        >
                            <link.icon className="w-4 h-4" />
                            {link.label}
                        </Link>
                    );
                })}
            </nav>

            <div className="pt-4 border-t border-[var(--border-primary)]">
                <button className="flex items-center gap-3 px-3 py-1.5 w-full text-left rounded-md text-sm text-[var(--fg-secondary)] hover:bg-[var(--bg-hover)] hover:text-[var(--fg-primary)]">
                    <Settings className="w-4 h-4" />
                    Settings
                </button>
            </div>
        </aside>
    );
}
