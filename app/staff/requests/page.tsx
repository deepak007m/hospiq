'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { StaffLayout } from '@/components/layout/staff-layout';
import { getAllRequests } from '@/lib/demo-store';
import { useState } from 'react';
import type { Request } from '@/lib/types/database';
import { PriorityBadge } from '@/components/ui/priority-badge';
import { StatusBadge } from '@/components/ui/status-badge';
import { SLATimer } from '@/components/ui/sla-timer';
import { formatRelative } from '@/lib/utils';
import { Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';

export default function StaffRequestsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [requests, setRequests] = useState<Request[]>([]);

    useEffect(() => {
        if (!isLoading && !user) {
            router.push('/login');
            return;
        }
        if (user) {
            setRequests(getAllRequests().slice(0, 20));
        }
    }, [user, isLoading, router]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-brand-ivory flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-brand-burgundy" />
            </div>
        );
    }

    if (!user) return null;

    return (
        <StaffLayout>
            <div className="mb-6">
                <h1 className="text-2xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>All Requests</h1>
                <p className="text-sm mt-1" style={{ color: '#9A7A50' }}>Operational request queue view</p>
            </div>
            <div className="space-y-3">
                {requests.map((req, i) => (
                    <motion.div
                        key={req.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.04 }}
                        className="bg-white rounded-2xl border p-4"
                        style={{ borderColor: '#E8DCC8' }}
                    >
                        <div className="flex items-center gap-3 flex-wrap">
                            <div className={`w-1 h-10 rounded-full flex-shrink-0 ${req.priority === 'CRITICAL' ? 'bg-red-500' : req.priority === 'HIGH' ? 'bg-orange-500' : req.priority === 'MEDIUM' ? 'bg-amber-500' : 'bg-green-500'}`} />
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-1 flex-wrap">
                                    <span className="text-xs font-mono" style={{ color: '#C9A84C' }}>{req.id.toUpperCase()}</span>
                                    <PriorityBadge priority={req.priority} size="sm" />
                                    <StatusBadge status={req.status} size="sm" />
                                </div>
                                <p className="text-sm text-gray-700 truncate">{req.description}</p>
                                <p className="text-xs text-gray-400 mt-0.5">Room {req.room_number} · {req.category} · {formatRelative(req.created_at)}</p>
                            </div>
                            {req.sla_deadline && !['COMPLETED', 'CANCELLED'].includes(req.status) && (
                                <SLATimer deadline={req.sla_deadline} status={req.status} compact />
                            )}
                        </div>
                    </motion.div>
                ))}
            </div>
        </StaffLayout>
    );
}
