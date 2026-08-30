import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, formatDistanceToNow, differenceInMinutes, differenceInSeconds } from 'date-fns';
import type { Priority, RequestStatus, SLAState } from './types/database';

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export function formatDate(date: string | Date) {
    return format(new Date(date), 'dd MMM yyyy, hh:mm a');
}

export function formatRelative(date: string | Date) {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function formatTime(date: string | Date) {
    return format(new Date(date), 'hh:mm a');
}

export function calculateSLAState(deadline: string | Date, status: RequestStatus): SLAState {
    if (status === 'COMPLETED' || status === 'CANCELLED') return 'ON_TRACK';
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const totalMs = deadlineDate.getTime() - new Date(new Date(deadline).getTime() - getSLAMs(deadline)).getTime();
    const remainingMs = deadlineDate.getTime() - now.getTime();
    if (remainingMs <= 0) return 'BREACHED';
    const percentRemaining = remainingMs / totalMs;
    if (percentRemaining <= 0.25) return 'AT_RISK';
    return 'ON_TRACK';
}

function getSLAMs(deadline: string | Date): number {
    // Fallback - not critical for display
    return 15 * 60 * 1000;
}

export function getRemainingTime(deadline: string | Date): { minutes: number; seconds: number; isOverdue: boolean } {
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const diff = deadlineDate.getTime() - now.getTime();
    if (diff <= 0) {
        const overdueSecs = Math.abs(Math.floor(diff / 1000));
        return {
            minutes: Math.floor(overdueSecs / 60),
            seconds: overdueSecs % 60,
            isOverdue: true,
        };
    }
    const totalSecs = Math.floor(diff / 1000);
    return {
        minutes: Math.floor(totalSecs / 60),
        seconds: totalSecs % 60,
        isOverdue: false,
    };
}

export function getPriorityConfig(priority: Priority) {
    const configs = {
        CRITICAL: {
            label: 'Critical',
            color: 'text-red-600',
            bg: 'bg-red-50',
            border: 'border-red-200',
            badge: 'bg-red-100 text-red-800 border-red-300',
            dot: 'bg-red-500',
        },
        HIGH: {
            label: 'High',
            color: 'text-orange-600',
            bg: 'bg-orange-50',
            border: 'border-orange-200',
            badge: 'bg-orange-100 text-orange-800 border-orange-300',
            dot: 'bg-orange-500',
        },
        MEDIUM: {
            label: 'Medium',
            color: 'text-amber-600',
            bg: 'bg-amber-50',
            border: 'border-amber-200',
            badge: 'bg-amber-100 text-amber-800 border-amber-300',
            dot: 'bg-amber-500',
        },
        LOW: {
            label: 'Low',
            color: 'text-green-600',
            bg: 'bg-green-50',
            border: 'border-green-200',
            badge: 'bg-green-100 text-green-800 border-green-300',
            dot: 'bg-green-500',
        },
    };
    return configs[priority];
}

export function getStatusConfig(status: RequestStatus) {
    const configs: Record<RequestStatus, { label: string; badge: string }> = {
        NEW: { label: 'New', badge: 'bg-slate-100 text-slate-700 border-slate-300' },
        CLASSIFIED: { label: 'Classified', badge: 'bg-blue-100 text-blue-700 border-blue-300' },
        ASSIGNED: { label: 'Assigned', badge: 'bg-purple-100 text-purple-700 border-purple-300' },
        ACCEPTED: { label: 'Accepted', badge: 'bg-indigo-100 text-indigo-700 border-indigo-300' },
        IN_PROGRESS: { label: 'In Progress', badge: 'bg-yellow-100 text-yellow-700 border-yellow-300' },
        AT_RISK: { label: 'At Risk', badge: 'bg-orange-100 text-orange-700 border-orange-300' },
        ESCALATED: { label: 'Escalated', badge: 'bg-red-100 text-red-700 border-red-300' },
        COMPLETED: { label: 'Completed', badge: 'bg-green-100 text-green-700 border-green-300' },
        CANCELLED: { label: 'Cancelled', badge: 'bg-gray-100 text-gray-600 border-gray-300' },
    };
    return configs[status];
}

export function getSLAStateConfig(state: SLAState) {
    const configs = {
        ON_TRACK: { label: 'On Track', color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-200' },
        AT_RISK: { label: 'At Risk', color: 'text-orange-600', bg: 'bg-orange-50', border: 'border-orange-200' },
        BREACHED: { label: 'Breached', color: 'text-red-600', bg: 'bg-red-50', border: 'border-red-200' },
    };
    return configs[state];
}

export function generateRequestId(): string {
    const num = Math.floor(Math.random() * 9000) + 1000;
    return `RQ-${num}`;
}

export function getGreeting(): string {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
}

export function truncateText(text: string, maxLength: number): string {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength) + '...';
}
