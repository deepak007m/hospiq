'use client';

import { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { NotificationBell } from '@/components/ui/notification-bell';
import { Home, ClipboardList, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
    { href: '/guest', icon: Home, label: 'Home' },
    { href: '/guest/requests', icon: ClipboardList, label: 'My Requests' },
];

export function GuestLayout({ children }: { children: ReactNode }) {
    const { user, logout } = useAuth();
    const pathname = usePathname();
    const router = useRouter();

    const handleLogout = () => { logout(); router.push('/'); };

    return (
        <div className="min-h-screen pattern-bg">
            {/* Top nav */}
            <header className="sticky top-0 z-20 flex items-center gap-4 px-6 py-4 bg-white/90 backdrop-blur-md border-b" style={{ borderColor: '#E8DCC8' }}>
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #8B2635, #5C1A1A)' }}>
                        <span className="text-amber-300 font-bold text-xs" style={{ fontFamily: 'Playfair Display, serif' }}>H</span>
                    </div>
                    <div>
                        <span className="font-bold text-sm" style={{ color: '#5C1A1A', fontFamily: 'Playfair Display, serif' }}>The Heritage Palace</span>
                    </div>
                </div>

                <nav className="flex-1 flex items-center gap-1">
                    {NAV_ITEMS.map((item) => {
                        const active = pathname === item.href || (item.href !== '/guest' && pathname.startsWith(item.href));
                        return (
                            <Link key={item.href} href={item.href} className={cn(
                                'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                                active ? 'text-amber-800 bg-amber-50' : 'text-gray-500 hover:text-gray-800'
                            )}>
                                <item.icon size={15} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="flex items-center gap-3">
                    <NotificationBell />
                    <span className="text-sm font-medium hidden md:block" style={{ color: '#5C1A1A' }}>{user?.name}</span>
                    <button onClick={handleLogout} className="text-gray-400 hover:text-gray-600 p-1">
                        <LogOut size={15} />
                    </button>
                </div>
            </header>

            <motion.main
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3 }}
            >
                {children}
            </motion.main>
        </div>
    );
}
