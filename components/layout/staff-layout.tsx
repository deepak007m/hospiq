'use client';

import { ReactNode, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { NotificationBell } from '@/components/ui/notification-bell';
import { LayoutDashboard, ClipboardList, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
    { href: '/staff', icon: LayoutDashboard, label: 'My Tasks' },
    { href: '/staff/requests', icon: ClipboardList, label: 'All Requests' },
];

export function StaffLayout({ children }: { children: ReactNode }) {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = () => { logout(); router.push('/'); };

    return (
        <div className="min-h-screen" style={{ background: '#F8F4EE' }}>
            {/* Top nav */}
            <header className="sticky top-0 z-20 flex items-center gap-4 px-6 py-4 bg-white border-b shadow-sm" style={{ borderColor: '#E8DCC8' }}>
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #8B2635, #5C1A1A)' }}>
                        <span className="text-amber-300 font-bold text-xs" style={{ fontFamily: 'Playfair Display, serif' }}>H</span>
                    </div>
                    <span className="font-semibold text-sm" style={{ color: '#5C1A1A', fontFamily: 'Playfair Display, serif' }}>HOSPIQ Staff</span>
                </div>

                <nav className="flex-1 flex items-center gap-1">
                    {NAV_ITEMS.map((item) => {
                        const active = pathname === item.href;
                        return (
                            <Link key={item.href} href={item.href} className={cn(
                                'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                                active ? 'bg-amber-50 text-amber-800' : 'text-gray-500 hover:text-gray-800 hover:bg-gray-50'
                            )}>
                                <item.icon size={15} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-3">
                    <NotificationBell />
                    <div className="flex items-center gap-2 text-sm">
                        <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold text-white" style={{ background: '#8B2635' }}>
                            {user?.name?.charAt(0)}
                        </div>
                        <span className="text-gray-700 font-medium hidden md:block">{user?.name}</span>
                    </div>
                    <button onClick={handleLogout} className="text-gray-400 hover:text-gray-600 p-1">
                        <LogOut size={15} />
                    </button>
                </div>
            </header>

            <motion.main
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
                className="max-w-6xl mx-auto p-6"
            >
                {children}
            </motion.main>
        </div>
    );
}
