'use client';

import { cn, getStatusConfig } from '@/lib/utils';
import type { RequestStatus } from '@/lib/types/database';

interface StatusBadgeProps {
    status: RequestStatus;
    size?: 'sm' | 'md';
}

export function StatusBadge({ status, size = 'md' }: StatusBadgeProps) {
    const config = getStatusConfig(status);
    return (
        <span className={cn(
            'inline-flex items-center border rounded-full font-medium',
            config.badge,
            size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-xs px-2.5 py-1'
        )}>
            {config.label}
        </span>
    );
}
