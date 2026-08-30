'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, CheckCheck } from 'lucide-react';
import { useAuth } from '@/lib/auth-context';
import { getNotificationsForUser, markNotificationsRead } from '@/lib/demo-store';
import { formatRelative } from '@/lib/utils';
import type { Notification, NotificationType } from '@/lib/types/database';

const TYPE_CONFIG: Record<NotificationType, { emoji: string; color: string }> = {
    GUEST_UPDATE: { emoji: '📋', color: 'bg-blue-50 border-blue-100' },
    NEW_TASK: { emoji: '🔔', color: 'bg-amber-50 border-amber-100' },
    TASK_REASSIGNED: { emoji: '🔄', color: 'bg-purple-50 border-purple-100' },
    SLA_WARNING: { emoji: '⚠️', color: 'bg-orange-50 border-orange-100' },
    SLA_BREACH: { emoji: '🚨', color: 'bg-red-50 border-red-100' },
    ESCALATION: { emoji: '📢', color: 'bg-red-50 border-red-100' },
    COMPLETION: { emoji: '✅', color: 'bg-green-50 border-green-100' },
};

export function NotificationBell() {
    const { user } = useAuth();
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [tick, setTick] = useState(0);

    useEffect(() => {
        // Refresh notifications every 5 seconds
        const interval = setInterval(() => setTick((t) => t + 1), 5000);
        return () => clearInterval(interval);
    }, []);

    useEffect(() => {
        if (!user) return;
        setNotifications(getNotificationsForUser(user.id));
    }, [user, tick, open]);

    const unreadCount = notifications.filter((n) => !n.read).length;

    const handleOpen = () => {
        setOpen(!open);
        if (!open && user) {
            // Mark all as read when opening
            markNotificationsRead(user.id);
            setTimeout(() => setNotifications(getNotificationsForUser(user.id)), 100);
        }
    };

    return (
        <div className="relative">
            <button
                onClick={handleOpen}
                className="relative p-2 rounded-xl hover:bg-amber-50 transition-colors"
                aria-label="Notifications"
            >
                <Bell size={20} style={{ color: '#5C1A1A' }} />
                <AnimatePresence>
                    {unreadCount > 0 && (
                        <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            exit={{ scale: 0 }}
                            className="notification-badge"
                        >
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </motion.span>
                    )}
                </AnimatePresence>
            </button>

            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: 8, scale: 0.96 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 8, scale: 0.96 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 top-12 w-80 bg-white rounded-2xl shadow-2xl border overflow-hidden z-50"
                        style={{ borderColor: '#E8DCC8', boxShadow: '0 20px 60px rgba(92,26,26,0.15)' }}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-4 py-3 border-b" style={{ borderColor: '#F0E8D8', background: '#FDF8F0' }}>
                            <div className="flex items-center gap-2">
                                <Bell size={16} style={{ color: '#8B2635' }} />
                                <span className="text-sm font-semibold" style={{ color: '#2C2C2C', fontFamily: 'Playfair Display, serif' }}>Notifications</span>
                            </div>
                            <button onClick={() => setOpen(false)} className="p-1 rounded hover:bg-amber-100">
                                <X size={14} style={{ color: '#9A7A50' }} />
                            </button>
                        </div>

                        {/* List */}
                        <div className="max-h-80 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="py-8 text-center">
                                    <Bell size={24} className="mx-auto mb-2 opacity-30" />
                                    <p className="text-sm text-gray-400">No notifications</p>
                                </div>
                            ) : (
                                <div className="divide-y" style={{ borderColor: '#F5EDD8' }}>
                                    {notifications.map((n, i) => {
                                        const cfg = TYPE_CONFIG[n.type] || { emoji: '📌', color: 'bg-gray-50 border-gray-100' };
                                        return (
                                            <motion.div
                                                key={n.id}
                                                initial={{ opacity: 0, x: 10 }}
                                                animate={{ opacity: 1, x: 0 }}
                                                transition={{ delay: i * 0.05 }}
                                                className={`px-4 py-3 ${!n.read ? 'bg-amber-50/50' : ''}`}
                                            >
                                                <div className="flex gap-3">
                                                    <span className="text-lg flex-shrink-0">{cfg.emoji}</span>
                                                    <div className="min-w-0">
                                                        <p className="text-xs font-semibold text-gray-800">{n.title}</p>
                                                        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{n.body}</p>
                                                        <p className="text-xs text-gray-400 mt-1">{formatRelative(n.created_at)}</p>
                                                    </div>
                                                    {!n.read && (
                                                        <div className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0 mt-1" />
                                                    )}
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
