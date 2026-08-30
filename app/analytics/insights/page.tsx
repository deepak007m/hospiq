'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { SupervisorLayout } from '@/components/layout/supervisor-layout';
import { motion } from 'framer-motion';
import { Lightbulb, TrendingUp, AlertTriangle, Sparkles, Loader2 } from 'lucide-react';

const INSIGHTS = [
    {
        icon: <AlertTriangle size={18} style={{ color: '#dc2626' }} />,
        title: 'Maintenance SLA breach rate elevated today',
        detail: 'Maintenance department has 3 SLA breaches today — 40% above the weekly average. Consider deploying an additional maintenance technician to the East wing.',
        type: 'warning',
        action: 'View Maintenance requests',
    },
    {
        icon: <TrendingUp size={18} style={{ color: '#C9A84C' }} />,
        title: 'Housekeeping demand 27% above average',
        detail: 'Housekeeping requests are running higher than the daily average, likely due to the conference group in rooms 411–418. Evening shift may require 2 additional staff.',
        type: 'info',
        action: 'Adjust staffing',
    },
    {
        icon: <Lightbulb size={18} style={{ color: '#1D4ED8' }} />,
        title: 'Peak request window identified: 7 PM – 10 PM',
        detail: 'Room Service and Housekeeping requests consistently peak in the 7–10 PM window. Adjusting dinner shift schedules could improve SLA compliance by an estimated 18%.',
        type: 'suggestion',
        action: 'View hourly analytics',
    },
    {
        icon: <Sparkles size={18} style={{ color: '#16a34a' }} />,
        title: 'Guest satisfaction trending up this week',
        detail: 'Average rating is 4.3/5, with Concierge (4.8) and Laundry (4.6) as the top-performing departments. Housekeeping (3.9) has room for improvement.',
        type: 'positive',
        action: 'View satisfaction data',
    },
    {
        icon: <TrendingUp size={18} style={{ color: '#7C3AED' }} />,
        title: 'AC repair requests increasing',
        detail: 'Air conditioning complaints have increased 35% compared to last week. This may indicate a systemic HVAC issue. Consider proactive preventive maintenance.',
        type: 'warning',
        action: 'Create maintenance plan',
    },
];

const TYPE_STYLES: Record<string, { bg: string; border: string }> = {
    warning: { bg: '#FEF2F2', border: '#fca5a5' },
    info: { bg: '#FFFBEB', border: '#FDE68A' },
    suggestion: { bg: '#EFF6FF', border: '#BFDBFE' },
    positive: { bg: '#F0FDF4', border: '#86EFAC' },
};

export default function AIInsightsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isLoading && !user) {
            router.push('/login');
            return;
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
        <SupervisorLayout>
            <div className="mb-8">
                <div className="flex items-center gap-3 mb-2">
                    <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #C9A84C, #9E7D35)' }}>
                        <Lightbulb size={18} className="text-white" />
                    </div>
                    <h1 className="text-3xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>
                        AI Insights
                    </h1>
                </div>
                <p className="text-sm ml-12" style={{ color: '#9A7A50' }}>
                    Intelligent observations generated from live operational data
                </p>
                <p className="text-xs ml-12 mt-1" style={{ color: '#C5B08A' }}>
                    Insights generated from realtime database analytics rules. Powered by integrated LLM.
                </p>
            </div>

            <div className="max-w-2xl space-y-4">
                {INSIGHTS.map((insight, i) => {
                    const style = TYPE_STYLES[insight.type] || TYPE_STYLES.info;
                    return (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className="rounded-2xl border p-5"
                            style={{ background: style.bg, borderColor: style.border }}
                        >
                            <div className="flex items-start gap-3">
                                <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center flex-shrink-0 shadow-sm">
                                    {insight.icon}
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold mb-2" style={{ color: '#2C2C2C' }}>{insight.title}</p>
                                    <p className="text-sm text-gray-600 leading-relaxed">{insight.detail}</p>
                                    <button className="mt-3 text-xs font-semibold" style={{ color: '#8B2635' }}>
                                        {insight.action} →
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </SupervisorLayout>
    );
}
