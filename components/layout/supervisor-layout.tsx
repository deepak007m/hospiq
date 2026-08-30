'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { NotificationBell } from '@/components/ui/notification-bell';
import {
    LayoutDashboard, List, Users, BarChart3, Lightbulb, LogOut, Menu, X
} from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
    { href: '/dashboard', icon: LayoutDashboard, label: 'Overview' },
    { href: '/dashboard/requests', icon: List, label: 'Live Requests' },
    { href: '/dashboard/staff', icon: Users, label: 'Staff' },
    { href: '/analytics', icon: BarChart3, label: 'Analytics' },
    { href: '/analytics/insights', icon: Lightbulb, label: 'AI Insights' },
];

export function SupervisorLayout({ children }: { children: ReactNode }) {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const router = useRouter();
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    return (
        <div className="min-h-screen flex" style={{ background: '#FDF8F0' }}>
            {/* Sidebar */}
            <aside className={cn(
                'fixed top-0 left-0 h-full w-64 z-40 flex flex-col transition-transform duration-300',
                mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
            )} style={{ background: 'linear-gradient(180deg, #5C1A1A 0%, #3a1111 100%)' }}>
                {/* Logo */}
                <div className="p-6 border-b border-white/10">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ background: '#C9A84C' }}>
                            <span className="text-white font-bold text-sm" style={{ fontFamily: 'Playfair Display, serif' }}>H</span>
                        </div>
                        <div>
                            <p className="text-white font-semibold text-sm" style={{ fontFamily: 'Playfair Display, serif' }}>HOSPIQ</p>
                            <p className="text-white/50 text-xs">Supervisor Portal</p>
                        </div>
                    </div>
                </div>

                {/* Nav */}
                <nav className="flex-1 p-4 space-y-1">
                    {NAV_ITEMS.map((item) => {
                        const active = pathname === item.href || pathname.startsWith(item.href + '/');
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className={cn(
                                    'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                                    active ? 'bg-white/15 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'
                                )}
                            >
                                <item.icon size={16} />
                                {item.label}
                                {active && <div className="ml-auto w-1 h-4 rounded-full bg-amber-400" />}
                            </Link>
                        );
                    })}
                </nav>

                {/* User */}
                <div className="p-4 border-t border-white/10">
                    <div className="flex items-center gap-3 mb-3">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold text-white" style={{ background: '#C9A84C' }}>
                            {user?.name?.charAt(0)}
                        </div>
                        <div className="min-w-0">
                            <p className="text-white text-xs font-medium truncate">{user?.name}</p>
                            <p className="text-white/40 text-xs capitalize">{user?.role}</p>
                        </div>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 text-white/50 hover:text-white text-xs w-full py-1 transition-colors"
                    >
                        <LogOut size={13} />
                        Sign out
                    </button>
                </div>
            </aside>

            {/* Mobile overlay */}
            {mobileOpen && (
                <div className="fixed inset-0 bg-black/40 z-30 lg:hidden" onClick={() => setMobileOpen(false)} />
            )}

            {/* Main */}
            <main className="flex-1 lg:ml-64 min-h-screen flex flex-col">
                {/* Topbar */}
                <header className="sticky top-0 z-20 flex items-center justify-between px-6 py-4 border-b bg-white/80 backdrop-blur-md"
                    style={{ borderColor: '#E8DCC8' }}>
                    <button className="lg:hidden p-1" onClick={() => setMobileOpen(!mobileOpen)}>
                        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>
                    <div className="flex-1" />
                    <NotificationBell />
                </header>

                <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3 }}
                    className="flex-1 p-6"
                >
                    {children}
                </motion.div>
            </main>
        </div>
    );
}
