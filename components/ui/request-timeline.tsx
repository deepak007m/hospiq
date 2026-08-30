'use client';

import { motion } from 'framer-motion';
import { formatRelative } from '@/lib/utils';
import type { RequestEvent, EventType } from '@/lib/types/database';
import {
    CheckCircle2, Clock, User, Zap, AlertTriangle, XCircle,
    ArrowUpCircle, Bell, Star, MessageSquare, Tag, Shield
} from 'lucide-react';

const EVENT_CONFIG: Record<EventType, { icon: React.ReactNode; label: string; color: string }> = {
    REQUEST_CREATED: { icon: <Clock size={14} />, label: 'Request received', color: 'bg-slate-100 text-slate-600' },
    AI_CLASSIFIED: { icon: <Zap size={14} />, label: 'AI classification complete', color: 'bg-blue-100 text-blue-600' },
    PRIORITY_ASSIGNED: { icon: <Tag size={14} />, label: 'Priority assigned', color: 'bg-purple-100 text-purple-600' },
    DEPARTMENT_ASSIGNED: { icon: <Shield size={14} />, label: 'Department selected', color: 'bg-indigo-100 text-indigo-600' },
    STAFF_RECOMMENDED: { icon: <User size={14} />, label: 'Staff recommended', color: 'bg-cyan-100 text-cyan-600' },
    STAFF_ASSIGNED: { icon: <User size={14} />, label: 'Staff assigned', color: 'bg-violet-100 text-violet-600' },
    STAFF_ACCEPTED: { icon: <CheckCircle2 size={14} />, label: 'Task accepted by staff', color: 'bg-green-100 text-green-600' },
    TASK_STARTED: { icon: <ArrowUpCircle size={14} />, label: 'Work started', color: 'bg-yellow-100 text-yellow-600' },
    SLA_WARNING: { icon: <AlertTriangle size={14} />, label: 'SLA at risk', color: 'bg-orange-100 text-orange-600' },
    SLA_BREACHED: { icon: <XCircle size={14} />, label: 'SLA breached', color: 'bg-red-100 text-red-600' },
    ESCALATED: { icon: <AlertTriangle size={14} />, label: 'Request escalated', color: 'bg-red-100 text-red-700' },
    TASK_COMPLETED: { icon: <CheckCircle2 size={14} />, label: 'Task completed', color: 'bg-green-100 text-green-700' },
    GUEST_NOTIFIED: { icon: <Bell size={14} />, label: 'Guest notified', color: 'bg-amber-100 text-amber-600' },
    FEEDBACK_RECEIVED: { icon: <Star size={14} />, label: 'Feedback received', color: 'bg-pink-100 text-pink-600' },
    NOTE_ADDED: { icon: <MessageSquare size={14} />, label: 'Note added', color: 'bg-slate-100 text-slate-600' },
    PRIORITY_CHANGED: { icon: <Tag size={14} />, label: 'Priority updated', color: 'bg-purple-100 text-purple-600' },
    REASSIGNED: { icon: <User size={14} />, label: 'Request reassigned', color: 'bg-blue-100 text-blue-600' },
    CANCELLED: { icon: <XCircle size={14} />, label: 'Request cancelled', color: 'bg-gray-100 text-gray-600' },
};

interface RequestTimelineProps {
    events: RequestEvent[];
}

export function RequestTimeline({ events }: RequestTimelineProps) {
    return (
        <div className="relative">
            <div className="absolute left-5 top-0 bottom-0 w-px bg-amber-200" />
            <div className="space-y-3">
                {events.map((event, i) => {
                    const config = EVENT_CONFIG[event.event_type] || {
                        icon: <Clock size={14} />,
                        label: event.event_type.replace(/_/g, ' '),
                        color: 'bg-slate-100 text-slate-600'
                    };
                    return (
                        <motion.div
                            key={event.id}
                            initial={{ opacity: 0, x: -12 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.3, delay: i * 0.05 }}
                            className="relative flex gap-4 pl-12"
                        >
                            {/* Icon */}
                            <div className={`absolute left-0 top-0 w-10 h-10 rounded-full flex items-center justify-center z-10 ${config.color}`}>
                                {config.icon}
                            </div>

                            {/* Content */}
                            <div className="flex-1 min-w-0 pb-3 pt-1">
                                <p className="text-sm font-medium text-gray-800">{config.label}</p>

                                {/* Metadata */}
                                {event.metadata && Object.keys(event.metadata).length > 0 && (
                                    <div className="mt-1 flex flex-wrap gap-1.5">
                                        {Object.entries(event.metadata).map(([k, v]) => (
                                            <span key={k} className="text-xs bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-full">
                                                <span className="opacity-60">{k}:</span> {String(v)}
                                            </span>
                                        ))}
                                    </div>
                                )}

                                <p className="text-xs text-gray-400 mt-1">{formatRelative(event.created_at)}</p>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}
