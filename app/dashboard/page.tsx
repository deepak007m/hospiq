'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { SupervisorLayout } from '@/components/layout/supervisor-layout';
import { useRouter } from 'next/navigation';
import { getSupervisorTasks, getStaffAvailability } from '@/lib/api/client-queries';
import { completeTaskAction } from '@/lib/api/server-actions';
import { createClient } from '@/lib/supabase/client';
import type { Task, StaffAvailability } from '@/lib/types/database';
import { PriorityBadge } from '@/components/ui/priority-badge';
import { StatusBadge } from '@/components/ui/status-badge';
import { SLATimer } from '@/components/ui/sla-timer';
import { RequestTimeline } from '@/components/ui/request-timeline';
import { formatRelative, formatDate } from '@/lib/utils';
import {
    X, AlertTriangle, CheckCircle2, Users, Clock, BarChart3,
    Activity, Plus, Search, Filter, ChevronRight, Zap, User,
    Building2, RefreshCw, Loader2, ArrowUpCircle, Eye, Hand
} from 'lucide-react';

function TaskDetailModal({ task, onClose, onUpdate }: {
    task: Task;
    onClose: () => void;
    onUpdate: () => void;
}) {
    const [note, setNote] = useState('');
    const [loading, setLoading] = useState<string | null>(null);

    const handleAction = async (action: string) => {
        setLoading(action);
        if (action === 'complete') {
            try {
                await completeTaskAction(task.id, note || 'Completed by supervisor override.');
                onUpdate();
                onClose();
            } catch (e) { console.error(e); }
        }
        setLoading(null);
    };

    // Synthesize simple timeline from task/request
    const synthesizedEvents = [
        { id: task.id + '-1', event_type: 'TASK_CREATED', created_at: task.created_at }
    ];
    if (task.assigned_at) {
        synthesizedEvents.push({ id: task.id + '-2', event_type: 'STAFF_ASSIGNED', created_at: task.assigned_at });
    }
    if (task.started_at) {
        synthesizedEvents.push({ id: task.id + '-3', event_type: 'TASK_STARTED', created_at: task.started_at });
    }
    if (task.completed_at) {
        synthesizedEvents.push({ id: task.id + '-4', event_type: 'TASK_COMPLETED', created_at: task.completed_at });
    }

    const roomNumber = task.request?.room?.room_number || 'Unknown';
    const description = task.request?.description || task.instructions;
    const guestName = task.request?.guest?.full_name || 'Guest';
    const deptName = task.department?.name || 'Department';

    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <motion.div
                initial={{ scale: 0.94, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.94, y: 20 }}
                className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
                style={{ boxShadow: '0 32px 80px rgba(92,26,26,0.2)' }}
            >
                <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between z-10" style={{ borderColor: '#E8DCC8' }}>
                    <div className="flex items-center gap-3">
                        <span className="font-mono text-sm font-medium" style={{ color: '#C9A84C' }}>{task.id.substring(0, 8).toUpperCase()}</span>
                        <PriorityBadge priority={task.priority} />
                        <StatusBadge status={task.status as any} />
                    </div>
                    <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
                        <X size={18} style={{ color: '#9A7A50' }} />
                    </button>
                </div>

                <div className="p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="space-y-4">
                        <div className="p-4 rounded-xl border" style={{ background: '#FDF8F0', borderColor: '#E8DCC8' }}>
                            <p className="text-xs font-semibold text-gray-500 mb-2">GUEST REQUEST & INSTRUCTIONS</p>
                            <p className="text-sm font-semibold text-gray-800 mb-1">
                                {guestName} · Room {roomNumber}
                            </p>
                            <p className="text-sm text-gray-600 leading-relaxed italic">"{description}"</p>
                            <p className="text-xs text-gray-400 mt-2">{formatDate(task.created_at)}</p>
                        </div>

                        <div className="p-4 rounded-xl border" style={{ borderColor: '#E8DCC8' }}>
                            <p className="text-xs font-semibold text-gray-500 mb-2">SLA MONITORING</p>
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-xs text-gray-500">Deadline</p>
                                    <p className="text-xs font-medium">{task.sla_deadline ? formatDate(task.sla_deadline) : '—'}</p>
                                </div>
                            </div>
                            {task.sla_deadline && (
                                <div className="mt-3">
                                    <SLATimer deadline={task.sla_deadline} status={task.status as any} />
                                </div>
                            )}
                        </div>

                        <div className="p-4 rounded-xl border" style={{ borderColor: '#E8DCC8' }}>
                            <p className="text-xs font-semibold text-gray-500 mb-3">SUPERVISOR ACTIONS</p>
                            <textarea
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                placeholder="Add override note..."
                                rows={2}
                                className="w-full resize-none rounded-lg border p-2 text-xs mb-3 outline-none"
                                style={{ borderColor: '#E8DCC8', fontFamily: 'Inter' }}
                            />
                            <div className="flex gap-2 flex-wrap">
                                {!['COMPLETED', 'CANCELLED'].includes(task.status) && (
                                    <button
                                        onClick={() => handleAction('complete')}
                                        disabled={loading !== null}
                                        className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-white"
                                        style={{ background: 'linear-gradient(135deg, #16a34a, #166534)' }}
                                    >
                                        {loading === 'complete' ? <Loader2 size={12} className="animate-spin" /> : <CheckCircle2 size={12} />}
                                        Mark Task Complete
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="p-4 rounded-xl border" style={{ borderColor: '#E8DCC8' }}>
                            <p className="text-xs font-semibold text-gray-500 mb-3">STAFF ASSIGNMENT</p>
                            {task.assigned_staff ? (
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{ background: '#8B2635' }}>
                                        {task.assigned_staff.full_name?.charAt(0) || 'U'}
                                    </div>
                                    <div>
                                        <p className="font-semibold text-sm">{task.assigned_staff.full_name}</p>
                                        <p className="text-xs text-gray-400">{deptName}</p>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm italic text-gray-500">Unassigned task waiting for auto-route or manual assignment.</p>
                            )}
                        </div>

                        <div className="p-4 rounded-xl border" style={{ borderColor: '#E8DCC8' }}>
                            <p className="text-xs font-semibold text-gray-500 mb-3">TASK TIMELINE</p>
                            <RequestTimeline events={synthesizedEvents as any} />
                        </div>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    );
}

function ActivityFeed({ tasks }: { tasks: Task[] }) {
    // Generate recent events from tasks to fake an activity feed
    const events: any[] = [];
    tasks.forEach(t => {
        events.push({ id: t.id + '-c', type: 'Created', time: t.created_at, title: t.instructions });
        if (t.completed_at) events.push({ id: t.id + '-d', type: 'Completed', time: t.completed_at, title: t.instructions });
    });
    const sorted = events.sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 20);

    return (
        <div className="bg-white rounded-2xl border h-full flex flex-col" style={{ borderColor: '#E8DCC8' }}>
            <div className="flex items-center gap-2 px-4 py-3 border-b" style={{ borderColor: '#F0E8D8', background: '#FDF8F0', borderRadius: '1rem 1rem 0 0' }}>
                <Activity size={15} style={{ color: '#8B2635' }} />
                <span className="text-sm font-semibold" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>Live Task Activity</span>
                <div className="ml-auto w-2 h-2 rounded-full bg-green-400 animate-pulse" />
            </div>
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
                <AnimatePresence initial={false}>
                    {sorted.map((event) => (
                        <motion.div
                            key={event.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0 }}
                            className="p-2.5 rounded-xl text-xs"
                            style={{ background: '#FEFDF8', border: '1px solid #F0E8D8' }}
                        >
                            <p className="font-medium text-gray-700">Task {event.type}</p>
                            <p className="text-gray-400 mt-0.5">{formatRelative(event.time)}</p>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
}

export default function SupervisorDashboardPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [tasks, setTasks] = useState<Task[]>([]);
    const [availability, setAvailability] = useState<StaffAvailability[]>([]);
    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [search, setSearch] = useState('');
    const [tick, setTick] = useState(0);

    const refresh = useCallback(async () => {
        if (!user) return;

        // Supervisor usually restricted by profile.department_id, but if none use generic
        const data = await getSupervisorTasks();
        const avData = await getStaffAvailability();

        // Ensure accurate profile level permissions if available, for now show all tasks
        setTasks(data);
        setAvailability(avData);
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
        const interval = setInterval(() => {
            setTick(t => t + 1);
        }, 8000);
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

    const filtered = tasks.filter((r) => {
        const matchSearch = !search ||
            (r.instructions && r.instructions.toLowerCase().includes(search.toLowerCase())) ||
            (r.request?.room?.room_number?.includes(search));
        return matchSearch;
    });

    const active = tasks.filter((r) => !['COMPLETED', 'CANCELLED'].includes(r.status));
    const critical = active.filter((r) => r.priority === 'CRITICAL');
    const waiting = active.filter((r) => r.status === 'UNASSIGNED');
    const breached = tasks.filter((r) => r.sla_deadline && new Date(r.sla_deadline) < new Date() && !['COMPLETED', 'CANCELLED'].includes(r.status));
    const completedToday = tasks.filter((r) => r.status === 'COMPLETED');

    const availableStaffCount = availability.filter(a => a.status === 'AVAILABLE').length;

    return (
        <SupervisorLayout>
            <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
                <div>
                    <h1 className="text-3xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>
                        Supervisor Operations
                    </h1>
                    <p className="mt-1 text-sm" style={{ color: '#9A7A50' }}>
                        Real-time Task Orchestration · Live Data
                    </p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={() => { setTick((t) => t + 1); }}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-medium hover:bg-amber-50 transition-colors"
                        style={{ borderColor: '#E8DCC8', color: '#5C1A1A' }}
                    >
                        <RefreshCw size={14} />
                        Refresh Data
                    </button>
                    <button
                        onClick={() => router.push('/guest')}
                        className="btn-primary flex items-center gap-2 text-sm"
                    >
                        <Plus size={14} />
                        Test Guest View
                    </button>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 mb-8">
                {[
                    { label: 'Active Tasks', value: active.length, color: '#5C1A1A', bg: '#FDF8F0' },
                    { label: 'Staff Online', value: availableStaffCount, color: '#16a34a', bg: '#f0fdf4' },
                    { label: 'Unassigned', value: waiting.length, color: '#d97706', bg: '#fffbeb' },
                    { label: 'Critical', value: critical.length, color: '#dc2626', bg: '#fef2f2' },
                    { label: 'SLA Breached', value: breached.length, color: '#b91c1c', bg: '#fef2f2' },
                    { label: 'Completed', value: completedToday.length, color: '#166534', bg: '#F0FDF4' },
                    { label: 'Total', value: tasks.length, color: '#4A4A4A', bg: '#f8f4ee' },
                ].map((m, i) => (
                    <motion.div
                        key={m.label}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.06 }}
                        className="rounded-2xl p-4 border text-center"
                        style={{ background: m.bg, borderColor: '#E8DCC8' }}
                    >
                        <p className="text-2xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: m.color }}>{m.value}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{m.label}</p>
                    </motion.div>
                ))}
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
                <div className="xl:col-span-2 space-y-4">
                    <div className="flex flex-wrap gap-3">
                        <div className="relative flex-1 min-w-48">
                            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search tasks, rooms..."
                                className="w-full pl-9 pr-3 py-2.5 rounded-xl border text-sm outline-none"
                                style={{ borderColor: '#E8DCC8', background: 'white' }}
                            />
                        </div>
                    </div>

                    <div className="space-y-3">
                        {filtered.length === 0 && (
                            <div className="text-center py-12 bg-white rounded-2xl border" style={{ borderColor: '#E8DCC8' }}>
                                <Search size={24} className="mx-auto mb-2 text-gray-300" />
                                <p className="text-gray-400 text-sm">No tasks match your filters</p>
                            </div>
                        )}
                        {filtered.map((req, i) => (
                            <motion.div
                                key={req.id}
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.04 }}
                                className="bg-white rounded-2xl border p-4 cursor-pointer hover:shadow-lg transition-all group"
                                style={{ borderColor: '#E8DCC8', boxShadow: '0 1px 6px rgba(92,26,26,0.05)' }}
                                onClick={() => setSelectedTask(req)}
                            >
                                <div className="flex items-center gap-3 flex-wrap">
                                    <div className={`w-1 h-12 rounded-full flex-shrink-0 ${req.priority === 'CRITICAL' ? 'bg-red-500' : req.priority === 'HIGH' ? 'bg-orange-500' : req.priority === 'MEDIUM' ? 'bg-amber-500' : 'bg-green-500'}`} />

                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 flex-wrap mb-1">
                                            <span className="text-xs font-mono font-medium" style={{ color: '#C9A84C' }}>{req.id.substring(0, 8).toUpperCase()}</span>
                                            <PriorityBadge priority={req.priority} size="sm" />
                                            <StatusBadge status={req.status as any} size="sm" />
                                            <span className="text-xs text-gray-400 ml-auto">{formatRelative(req.created_at)}</span>
                                        </div>
                                        <p className="text-sm text-gray-700 font-medium truncate">{req.instructions}</p>
                                        <div className="flex items-center gap-3 mt-1 flex-wrap">
                                            <span className="text-xs text-gray-400">Room {req.request?.room?.room_number || 'Unknown'}</span>
                                            <span className="text-xs font-medium px-1.5 py-0.5 rounded" style={{ background: '#F5EDD8', color: '#6B4F28' }}>
                                                {req.department?.name || 'Department'}
                                            </span>
                                            {req.assigned_staff ? (
                                                <span className="text-xs text-gray-400">👤 {req.assigned_staff.full_name}</span>
                                            ) : (
                                                <span className="text-xs text-gray-400 italic">No Staff Assigned</span>
                                            )}
                                            {req.sla_deadline && !['COMPLETED', 'CANCELLED'].includes(req.status) && (
                                                <SLATimer deadline={req.sla_deadline} status={req.status as any} compact />
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex-shrink-0">
                                        <Eye size={16} className="text-gray-300 group-hover:text-amber-600 transition-colors" />
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>

                <div className="min-h-96">
                    <ActivityFeed tasks={tasks} />
                </div>
            </div>

            <AnimatePresence>
                {selectedTask && (
                    <TaskDetailModal
                        task={selectedTask}
                        onClose={() => setSelectedTask(null)}
                        onUpdate={() => setTick(t => t + 1)}
                    />
                )}
            </AnimatePresence>
        </SupervisorLayout>
    );
}
