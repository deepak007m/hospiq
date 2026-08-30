'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { StaffLayout } from '@/components/layout/staff-layout';
import { useRouter } from 'next/navigation';
import { getStaffTasks } from '@/lib/api/client-queries';
import { acceptTaskAction, startTaskAction, completeTaskAction } from '@/lib/api/server-actions';
import type { Task, User } from '@/lib/types/database';
import { PriorityBadge } from '@/components/ui/priority-badge';
import { StatusBadge } from '@/components/ui/status-badge';
import { SLATimer } from '@/components/ui/sla-timer';
import { getGreeting } from '@/lib/utils';
import {
    CheckCircle2, PlayCircle, AlertTriangle, Loader2, X, ClipboardList, Clock, BarChart3
} from 'lucide-react';

function CompleteTaskModal({ task, onClose, onComplete }: {
    task: Task;
    onClose: () => void;
    onComplete: () => void;
}) {
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState(false);

    const handleComplete = async () => {
        setLoading(true);
        try {
            await completeTaskAction(task.id, note || 'Task completed successfully.');
            onComplete();
            onClose();
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.94, y: 16 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.94, y: 16 }}
                className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>
                        Complete Task
                    </h3>
                    <button onClick={onClose} className="p-1 rounded hover:bg-gray-100">
                        <X size={16} style={{ color: '#9A7A50' }} />
                    </button>
                </div>

                <p className="text-sm text-gray-500 mb-4">
                    Add a completion note to help the supervisor and guest.
                </p>

                <textarea
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="e.g. AC filter replaced and cooling restored."
                    rows={3}
                    className="w-full resize-none rounded-xl border p-3 text-sm outline-none"
                    style={{ borderColor: '#E8DCC8', fontFamily: 'Inter' }}
                />

                <button
                    onClick={handleComplete}
                    disabled={loading}
                    className="btn-primary w-full mt-4 flex items-center justify-center gap-2"
                >
                    {loading ? <Loader2 size={15} className="animate-spin" /> : <CheckCircle2 size={15} />}
                    Mark as Completed
                </button>
            </motion.div>
        </motion.div>
    );
}

function TaskCard({ task, onUpdate }: { task: Task; onUpdate: () => void }) {
    const [showComplete, setShowComplete] = useState(false);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    const handleAccept = async () => {
        setActionLoading('accept');
        try {
            await acceptTaskAction(task.id);
            onUpdate();
        } catch (e) { console.error(e); }
        setActionLoading(null);
    };

    const handleStart = async () => {
        setActionLoading('start');
        try {
            await startTaskAction(task.id);
            onUpdate();
        } catch (e) { console.error(e); }
        setActionLoading(null);
    };

    const isComplete = task.status === 'COMPLETED' || task.status === 'CANCELLED';

    // Fallbacks if joins are partially loaded
    const roomNumber = task.request?.room?.room_number || 'Unknown';
    const description = task.request?.description || task.instructions || 'No description provided';
    const guestName = task.request?.guest?.full_name || 'Guest';

    return (
        <>
            <motion.div
                layout
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border overflow-hidden"
                style={{ borderColor: '#E8DCC8', boxShadow: '0 2px 12px rgba(92,26,26,0.06)' }}
            >
                {/* Priority stripe */}
                <div className={`h-1 ${task.priority === 'CRITICAL' ? 'bg-red-500' : task.priority === 'HIGH' ? 'bg-orange-500' : task.priority === 'MEDIUM' ? 'bg-amber-500' : 'bg-green-500'}`} />

                <div className="p-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                                <span className="text-xs font-mono font-medium" style={{ color: '#C9A84C' }}>{task.id.substring(0, 8).toUpperCase()}</span>
                                <PriorityBadge priority={task.priority} size="sm" />
                                <StatusBadge status={task.status as any} size="sm" />
                            </div>
                            <p className="text-sm font-semibold text-gray-800">Room {roomNumber}</p>
                            <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{description}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap mb-4">
                        <span className="text-xs font-medium px-2 py-1 rounded-lg" style={{ background: '#F5EDD8', color: '#6B4F28' }}>
                            {task.department?.name || 'Assigned Dept'}
                        </span>
                        {task.sla_deadline && (
                            <SLATimer deadline={task.sla_deadline} status={task.status as any} compact />
                        )}
                    </div>

                    {/* Guest info */}
                    <p className="text-xs mb-4" style={{ color: '#9A7A50' }}>
                        👤 {guestName} · Room {roomNumber}
                    </p>

                    {/* Action buttons */}
                    {!isComplete && (
                        <div className="flex gap-2 flex-wrap">
                            {(task.status === 'UNASSIGNED' || task.status === 'ASSIGNED') && (
                                <button
                                    onClick={handleAccept}
                                    disabled={actionLoading === 'accept'}
                                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white transition-all"
                                    style={{ background: 'linear-gradient(135deg, #1D4ED8, #1e3a8a)' }}
                                >
                                    {actionLoading === 'accept' ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />}
                                    Accept Task
                                </button>
                            )}

                            {task.status === 'ACCEPTED' && (
                                <button
                                    onClick={handleStart}
                                    disabled={actionLoading === 'start'}
                                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white transition-all"
                                    style={{ background: 'linear-gradient(135deg, #d97706, #b45309)' }}
                                >
                                    {actionLoading === 'start' ? <Loader2 size={12} className="animate-spin" /> : <PlayCircle size={12} />}
                                    Start Task
                                </button>
                            )}

                            {task.status === 'IN_PROGRESS' && (
                                <button
                                    onClick={() => setShowComplete(true)}
                                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-white transition-all"
                                    style={{ background: 'linear-gradient(135deg, #16a34a, #166534)' }}
                                >
                                    <CheckCircle2 size={12} />
                                    Complete Task
                                </button>
                            )}
                        </div>
                    )}

                    {task.status === 'COMPLETED' && task.completion_notes && (
                        <div className="text-xs p-3 rounded-xl mt-2" style={{ background: '#F0FDF4', color: '#166534' }}>
                            ✓ {task.completion_notes}
                        </div>
                    )}
                </div>
            </motion.div>

            <AnimatePresence>
                {showComplete && (
                    <CompleteTaskModal
                        task={task}
                        onClose={() => setShowComplete(false)}
                        onComplete={onUpdate}
                    />
                )}
            </AnimatePresence>
        </>
    );
}

export default function StaffPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [tick, setTick] = useState(0);

    const refresh = useCallback(async () => {
        if (!user) return;
        const loadedTasks = await getStaffTasks();
        setTasks(loadedTasks);
    }, [user]);

    useEffect(() => {
        if (!isLoading && !user) {
            router.push('/login');
            return;
        }
    }, [user, isLoading, router]);

    useEffect(() => {
        refresh();
    }, [refresh, tick]);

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

    if (!user) return null;

    const activeTasks = tasks.filter((r) => !['COMPLETED', 'CANCELLED'].includes(r.status));
    const completedToday = tasks.filter((r) => r.status === 'COMPLETED');
    const urgentCount = activeTasks.filter((r) => r.priority === 'CRITICAL' || r.priority === 'HIGH').length;
    const inProgressCount = activeTasks.filter((r) => r.status === 'IN_PROGRESS').length;

    return (
        <StaffLayout>
            <div className="mb-8">
                <h1 className="text-2xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>
                    {getGreeting()}, {user.full_name.split(' ')[0]} 👋
                </h1>
                <p className="text-sm mt-1" style={{ color: '#9A7A50' }}>
                    Team Member
                </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
                {[
                    { label: 'Active Tasks', value: activeTasks.length, icon: ClipboardList, color: '#5C1A1A', bg: '#FDF8F0' },
                    { label: 'Urgent', value: urgentCount, icon: AlertTriangle, color: '#dc2626', bg: '#fef2f2' },
                    { label: 'In Progress', value: inProgressCount, icon: PlayCircle, color: '#d97706', bg: '#fffbeb' },
                    { label: 'Completed Today', value: completedToday.length, icon: CheckCircle2, color: '#16a34a', bg: '#f0fdf4' },
                ].map((metric, i) => (
                    <motion.div
                        key={metric.label}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="rounded-2xl p-4 border"
                        style={{ background: metric.bg, borderColor: '#E8DCC8' }}
                    >
                        <div className="flex items-center gap-2 mb-2">
                            <metric.icon size={16} style={{ color: metric.color }} />
                            <p className="text-xs font-medium text-gray-500">{metric.label}</p>
                        </div>
                        <p className="text-2xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: metric.color }}>
                            {metric.value}
                        </p>
                    </motion.div>
                ))}
            </div>

            <div className="mb-6">
                <h2 className="text-lg font-semibold mb-4" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>
                    My Tasks
                </h2>

                {activeTasks.length === 0 && completedToday.length === 0 ? (
                    <div className="text-center py-16 bg-white rounded-2xl border" style={{ borderColor: '#E8DCC8' }}>
                        <Clock size={32} className="mx-auto mb-3" style={{ color: '#D1C4A8' }} />
                        <p className="text-gray-400 font-medium">No tasks assigned</p>
                        <p className="text-xs text-gray-300 mt-1">New tasks will appear here when assigned</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {[...activeTasks, ...completedToday].map((req) => (
                            <TaskCard key={req.id} task={req} onUpdate={refresh} />
                        ))}
                    </div>
                )}
            </div>
        </StaffLayout>
    );
}
