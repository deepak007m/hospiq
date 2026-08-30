'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { GuestLayout } from '@/components/layout/guest-layout';
import { useRouter } from 'next/navigation';
import { getGuestRequests } from '@/lib/api/client-queries';
import { createClient } from '@/lib/supabase/client';
import type { Request } from '@/lib/types/database';
import { PriorityBadge } from '@/components/ui/priority-badge';
import { StatusBadge } from '@/components/ui/status-badge';
import { SLATimer } from '@/components/ui/sla-timer';
import { RequestTimeline } from '@/components/ui/request-timeline';
import { formatDate, formatRelative } from '@/lib/utils';
import { Star, ChevronDown, ChevronUp, Send, CheckCircle2, Clock, Loader2 } from 'lucide-react';

const GUEST_STATUS_MESSAGES: Record<string, string> = {
    NEW: 'Your request has been received and is being processed.',
    ACKNOWLEDGED: 'Our team has understood your request and is assigning a team.',
    ASSIGNED: 'A staff member has been selected for your request.',
    IN_PROGRESS: 'Our team is currently working on your request.',
    WAITING: 'We are prioritising your request. Our team is on the way.',
    ESCALATED: 'Your request has been escalated to our senior team.',
    COMPLETED: 'Your request has been completed. We hope you are satisfied!',
    CANCELLED: 'Your request has been cancelled.',
};

function RequestCard({ request, guest }: { request: Request; guest: { id: string, room_number: string } }) {
    const [expanded, setExpanded] = useState(false);

    // Synthesize simple events from our single postgres request row
    const synthesizedEvents = [
        {
            id: request.id + '-1',
            event_type: 'REQUEST_CREATED',
            created_at: request.created_at
        },
    ];
    if (request.acknowledged_at) {
        synthesizedEvents.push({ id: request.id + '-2', event_type: 'ACKNOWLEDGED', created_at: request.acknowledged_at });
    }
    if (request.status === 'IN_PROGRESS' || request.completed_at) {
        synthesizedEvents.push({ id: request.id + '-3', event_type: 'TASK_STARTED', created_at: request.updated_at });
    }
    if (request.completed_at) {
        synthesizedEvents.push({ id: request.id + '-4', event_type: 'TASK_COMPLETED', created_at: request.completed_at });
    }

    const statusMessage = GUEST_STATUS_MESSAGES[request.status] || '';

    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl border overflow-hidden"
            style={{ borderColor: '#E8DCC8', boxShadow: '0 2px 12px rgba(92,26,26,0.06)' }}
        >
            <div className={`h-1 ${request.priority === 'CRITICAL' ? 'bg-red-500' : request.priority === 'HIGH' ? 'bg-orange-500' : request.priority === 'MEDIUM' ? 'bg-amber-500' : 'bg-green-500'}`} />

            <div className="p-5">
                <div className="flex items-start justify-between gap-3 mb-3">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                            <span className="text-xs font-mono font-medium" style={{ color: '#C9A84C' }}>{request.id.substring(0, 8).toUpperCase()}</span>
                            <PriorityBadge priority={request.priority} size="sm" />
                            <StatusBadge status={request.status as any} size="sm" />
                        </div>
                        <p className="text-sm font-medium text-gray-800 leading-relaxed">{request.title}: {request.description}</p>
                        <p className="text-xs mt-1" style={{ color: '#9A7A50' }}>Room {guest.room_number || request.room?.room_number} · {formatRelative(request.created_at)}</p>
                    </div>
                </div>

                <div className="text-sm px-3 py-2.5 rounded-xl mb-3" style={{ background: '#FDF8F0', color: '#5C1A1A' }}>
                    {statusMessage}
                </div>

                <div className="flex items-center gap-3 flex-wrap mb-3">
                    <span className="text-xs font-medium px-2 py-1 rounded-lg" style={{ background: '#F5EDD8', color: '#6B4F28' }}>
                        {request.service?.department?.name || 'General'}
                    </span>
                    {request.sla_deadline && !['COMPLETED', 'CANCELLED'].includes(request.status) && (
                        <SLATimer deadline={request.sla_deadline} status={request.status as any} compact />
                    )}
                    {request.status === 'COMPLETED' && (
                        <span className="text-xs text-green-600 font-medium flex items-center gap-1">
                            <CheckCircle2 size={12} /> Completed
                        </span>
                    )}
                </div>

                <button
                    onClick={() => setExpanded(!expanded)}
                    className="flex items-center gap-1 text-xs mt-3 font-medium"
                    style={{ color: '#9A7A50' }}
                >
                    {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    {expanded ? 'Hide' : 'Show'} request timeline
                </button>
            </div>

            <AnimatePresence>
                {expanded && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="px-5 pb-5 border-t"
                        style={{ borderColor: '#F0E8D8' }}
                    >
                        <p className="text-xs font-semibold py-3" style={{ color: '#9A7A50' }}>REQUEST TIMELINE</p>
                        <RequestTimeline events={synthesizedEvents as any} />
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

export default function GuestRequestsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [guest, setGuest] = useState<{ id: string, room_number: string } | null>(null);
    const [requests, setRequests] = useState<Request[]>([]);
    const [tick, setTick] = useState(0);

    useEffect(() => {
        if (!isLoading && !user) {
            router.push('/login');
            return;
        }
        if (user) {
            const fetchGuestInfo = async () => {
                const supabase = createClient();
                const { data } = await supabase.from('rooms').select('room_number').eq('current_guest_id', user.id).single();
                setGuest({ id: user.id, room_number: data?.room_number || 'Unassigned' });
            };
            fetchGuestInfo();
        }
    }, [user, isLoading, router]);

    useEffect(() => {
        if (!guest) return;
        const load = async () => {
            const data = await getGuestRequests();
            setRequests(data);
        };
        load();
    }, [guest, tick]);

    useEffect(() => {
        const interval = setInterval(() => setTick((t) => t + 1), 10000);
        return () => clearInterval(interval);
    }, []);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-brand-ivory flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-brand-burgundy" />
            </div>
        );
    }

    if (!user || !guest) return null;

    return (
        <GuestLayout>
            <div className="max-w-2xl mx-auto px-4 py-8">
                <div className="mb-8">
                    <h1 className="text-2xl font-bold mb-1" style={{ fontFamily: 'Playfair Display, serif', color: '#5C1A1A' }}>
                        My Requests
                    </h1>
                    <p className="text-sm" style={{ color: '#9A7A50' }}>Room {guest.room_number} · Track all your requests</p>
                </div>

                {requests.length === 0 ? (
                    <div className="text-center py-16">
                        <Clock size={32} className="mx-auto mb-3" style={{ color: '#D1C4A8' }} />
                        <p className="text-gray-400">No requests yet</p>
                        <button onClick={() => router.push('/guest')} className="btn-primary mt-4 text-sm">
                            Make a Request
                        </button>
                    </div>
                ) : (
                    <div className="space-y-4">
                        {requests.map((req) => (
                            <RequestCard key={req.id} request={req} guest={guest} />
                        ))}
                    </div>
                )}
            </div>
        </GuestLayout>
    );
}
