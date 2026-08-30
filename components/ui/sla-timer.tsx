'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, AlertTriangle, XCircle } from 'lucide-react';
import { cn, getRemainingTime, getSLAStateConfig } from '@/lib/utils';
import type { SLAState, RequestStatus } from '@/lib/types/database';
import { getSLAState } from '@/lib/ai/sla-recommender';

interface SLATimerProps {
    deadline: string;
    status: RequestStatus;
    compact?: boolean;
}

export function SLATimer({ deadline, status, compact = false }: SLATimerProps) {
    const [time, setTime] = useState(() => getRemainingTime(deadline));
    const [slaState, setSlaState] = useState<SLAState>(() => getSLAState(deadline, status) as SLAState);

    const isFinished = status === 'COMPLETED' || status === 'CANCELLED';

    useEffect(() => {
        if (isFinished) return;
        const interval = setInterval(() => {
            setTime(getRemainingTime(deadline));
            setSlaState(getSLAState(deadline, status) as SLAState);
        }, 1000);
        return () => clearInterval(interval);
    }, [deadline, status, isFinished]);

    const config = getSLAStateConfig(slaState);

    if (isFinished) {
        return (
            <span className="inline-flex items-center gap-1 text-xs text-green-600 font-medium">
                <span className="w-2 h-2 rounded-full bg-green-500" />
                Completed
            </span>
        );
    }

    const Icon = slaState === 'BREACHED' ? XCircle : slaState === 'AT_RISK' ? AlertTriangle : Clock;
    const timeDisplay = time.isOverdue
        ? `+${time.minutes}m ${time.seconds}s`
        : `${time.minutes}m ${time.seconds.toString().padStart(2, '0')}s`;

    if (compact) {
        return (
            <span className={cn('inline-flex items-center gap-1 text-xs font-mono font-semibold', config.color)}>
                <Icon size={11} />
                {timeDisplay}
            </span>
        );
    }

    return (
        <div className={cn('inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs font-medium', config.bg, config.color, config.border)}>
            <Icon size={13} className={slaState !== 'ON_TRACK' ? 'animate-pulse' : ''} />
            <span className="font-mono font-bold">{timeDisplay}</span>
            <span className="opacity-70">{config.label}</span>
        </div>
    );
}
