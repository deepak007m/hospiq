'use client';

import { motion } from 'framer-motion';
import { cn, getPriorityConfig } from '@/lib/utils';
import type { Priority } from '@/lib/types/database';

interface PriorityBadgeProps {
    priority: Priority;
    size?: 'sm' | 'md';
    showDot?: boolean;
}

export function PriorityBadge({ priority, size = 'md', showDot = true }: PriorityBadgeProps) {
    const config = getPriorityConfig(priority);
    return (
        <span className={cn(
            'inline-flex items-center gap-1.5 border rounded-full font-medium',
            config.badge,
            size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1'
        )}>
            {showDot && <span className={cn('w-1.5 h-1.5 rounded-full flex-shrink-0', config.dot)} />}
            {config.label}
        </span>
    );
}
