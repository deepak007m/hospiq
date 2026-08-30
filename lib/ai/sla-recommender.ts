import { Priority, Staff, StaffRecommendation } from '../types/database';

export function getSLAMinutes(priority: Priority, category?: string): number {
    // Check category-specific overrides first
    const categoryOverrides: Record<string, number> = {
        Emergency: 5,
    };
    if (category && categoryOverrides[category]) return categoryOverrides[category];

    const defaults: Record<Priority, number> = {
        CRITICAL: 5,
        HIGH: 15,
        MEDIUM: 30,
        LOW: 60,
    };
    return defaults[priority];
}

export function calculateSLADeadline(priority: Priority, category?: string, createdAt?: Date): Date {
    const minutes = getSLAMinutes(priority, category);
    const base = createdAt || new Date();
    return new Date(base.getTime() + minutes * 60 * 1000);
}

export function getSLAState(deadline: Date | string, status: string): 'ON_TRACK' | 'AT_RISK' | 'BREACHED' {
    if (status === 'COMPLETED' || status === 'CANCELLED') return 'ON_TRACK';
    const now = new Date();
    const d = new Date(deadline);
    const remainingMs = d.getTime() - now.getTime();
    if (remainingMs <= 0) return 'BREACHED';
    // AT_RISK: less than 25% of time remaining (we use 3 min for display)
    if (remainingMs < 3 * 60 * 1000) return 'AT_RISK';
    return 'ON_TRACK';
}

export function recommendStaff(
    availableStaff: Staff[],
    department: string,
    priority: Priority,
    category?: string
): StaffRecommendation[] {
    if (!availableStaff.length) return [];

    const scored = availableStaff.map((staff) => {
        let score = 0;
        const reasons: string[] = [];

        // Availability (30%)
        if (staff.status === 'available') {
            score += 30;
            reasons.push('Currently available');
        } else if (staff.status === 'busy') {
            score += 10;
        }

        // Workload (40%) — lower workload = higher score
        const workloadScore = Math.max(0, 40 - staff.current_workload * 5);
        score += workloadScore;
        if (staff.current_workload <= 2) {
            reasons.push('Low active workload');
        } else if (staff.current_workload <= 4) {
            reasons.push('Moderate workload');
        }

        // Department match (20%)
        if (staff.department?.name === department) {
            score += 20;
            reasons.push(`${department} department match`);
        }

        // Skill match (10%)
        if (category && staff.skills?.some((s) => s.toLowerCase().includes(category.toLowerCase()))) {
            score += 10;
            reasons.push('Skill match for this category');
        }

        // Priority boost — for CRITICAL/HIGH, prefer available staff
        if ((priority === 'CRITICAL' || priority === 'HIGH') && staff.status === 'available') {
            score += 15;
        }

        return { staff, score, reasons };
    });

    return scored
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);
}
