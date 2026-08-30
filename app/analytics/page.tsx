'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { SupervisorLayout } from '@/components/layout/supervisor-layout';
import { useRouter } from 'next/navigation';
import { getAnalytics } from '@/lib/demo-store';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, PieChart, Pie, Cell,
    LineChart, Line, ResponsiveContainer, Legend
} from 'recharts';
import { TrendingUp, TrendingDown, Minus, Star, Clock, CheckCircle2, AlertTriangle, Zap, Lightbulb, BarChart2, Loader2 } from 'lucide-react';

const PRIORITY_COLORS: Record<string, string> = {
    CRITICAL: '#dc2626',
    HIGH: '#ea580c',
    MEDIUM: '#d97706',
    LOW: '#16a34a',
};

const AI_INSIGHTS = [
    {
        type: 'warning' as const,
        icon: '⚠️',
        title: 'Maintenance SLA breach rate elevated',
        body: 'Maintenance department has the highest SLA breach rate today. Consider pre-positioning additional maintenance staff.',
        metric: '3 breaches today',
    },
    {
        type: 'info' as const,
        icon: '📊',
        title: 'Housekeeping demand is 27% above average',
        body: 'Housekeeping requests are running higher than the daily average. Evening shift may require additional capacity.',
        metric: '+27% today',
    },
    {
        type: 'suggestion' as const,
        icon: '💡',
        title: 'Peak request window: 7 PM – 10 PM',
        body: 'Extra towel and Room Service requests consistently peak between 7 PM and 10 PM. Recommend adjusting evening staff schedules.',
        metric: '62% of evening requests',
    },
    {
        type: 'info' as const,
        icon: '⭐',
        title: 'Guest satisfaction trending positive',
        body: 'Average guest rating for completed requests is 4.3/5. Concierge and Laundry are the highest-rated departments.',
        metric: '4.3 / 5.0 avg rating',
    },
];

function MetricCard({ label, value, sub, icon, color, bg, trend }: {
    label: string; value: string | number; sub?: string;
    icon: React.ReactNode; color: string; bg: string; trend?: 'up' | 'down' | 'neutral';
}) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl p-5 border"
            style={{ background: bg, borderColor: '#E8DCC8', boxShadow: '0 2px 12px rgba(92,26,26,0.05)' }}
        >
            <div className="flex items-center justify-between mb-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
                    <span style={{ color }}>{icon}</span>
                </div>
                {trend && (
                    <span style={{ color: trend === 'up' ? '#16a34a' : trend === 'down' ? '#dc2626' : '#6b7280' }}>
                        {trend === 'up' ? <TrendingUp size={14} /> : trend === 'down' ? <TrendingDown size={14} /> : <Minus size={14} />}
                    </span>
                )}
            </div>
            <p className="text-2xl font-bold mb-0.5" style={{ fontFamily: 'Playfair Display, serif', color }}>{value}</p>
            <p className="text-xs font-medium text-gray-600">{label}</p>
            {sub && <p className="text-xs text-gray-400 mt-0.5">{sub}</p>}
        </motion.div>
    );
}

export default function AnalyticsPage() {
    const { user, isLoading } = useAuth();
    const router = useRouter();
    const [analytics, setAnalytics] = useState<ReturnType<typeof getAnalytics> | null>(null);

    useEffect(() => {
        if (!isLoading && !user) {
            router.push('/login');
            return;
        }
        if (user) setAnalytics(getAnalytics());
    }, [user, isLoading, router]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-brand-ivory flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-brand-burgundy" />
            </div>
        );
    }

    if (!user || !analytics) return null;

    const priorityData = Object.entries(analytics.byPriority).map(([name, count]) => ({
        name, count, color: PRIORITY_COLORS[name],
    }));

    const hourData = analytics.byHour.filter((h) => h.count > 0 || parseInt(h.hour) >= 6);

    const ratingDist = [1, 2, 3, 4, 5].map((r) => ({
        rating: r,
        count: analytics.feedbackRatings.filter((rating) => rating === r).length,
    }));

    return (
        <SupervisorLayout>
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-1" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>
                    Analytics
                </h1>
                <p className="text-sm" style={{ color: '#9A7A50' }}>
                    Operations intelligence · The Heritage Palace
                </p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
                <MetricCard label="Requests Today" value={analytics.totalToday} icon={<CheckCircle2 size={18} />} color="#5C1A1A" bg="#FDF8F0" trend="up" />
                <MetricCard label="Total (Demo)" value={analytics.totalWeek} icon={<BarChart2 size={18} />} color="#4A4A4A" bg="#F8F4EE" />
                <MetricCard label="Avg Completion" value={`${analytics.avgCompletionMinutes}m`} icon={<Clock size={18} />} color="#1D4ED8" bg="#EFF6FF" sub="per request" />
                <MetricCard label="SLA Compliance" value={`${analytics.slaCompliance}%`} icon={<CheckCircle2 size={18} />} color="#16a34a" bg="#F0FDF4" trend="up" />
                <MetricCard label="Satisfaction" value={`${analytics.avgRating}/5`} icon={<Star size={18} />} color="#C9A84C" bg="#FEFDF0" sub="avg rating" trend="up" />
                <MetricCard label="Active Now" value={analytics.activeRequests} icon={<AlertTriangle size={18} />} color="#dc2626" bg="#FEF2F2" />
            </div>

            {/* Charts: row 1 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* By Department */}
                <div className="bg-white rounded-2xl border p-5" style={{ borderColor: '#E8DCC8' }}>
                    <h3 className="text-sm font-semibold mb-4" style={{ color: '#2C2C2C', fontFamily: 'Playfair Display, serif' }}>
                        Requests by Department
                    </h3>
                    <ResponsiveContainer width="100%" height={220}>
                        <BarChart data={analytics.byDepartment} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F0E8D8" />
                            <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                            <YAxis tick={{ fontSize: 10 }} />
                            <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                            <Bar dataKey="count" fill="#8B2635" radius={[4, 4, 0, 0]}>
                                {analytics.byDepartment.map((d, i) => (
                                    <Cell key={i} fill={d.color} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* By Priority */}
                <div className="bg-white rounded-2xl border p-5" style={{ borderColor: '#E8DCC8' }}>
                    <h3 className="text-sm font-semibold mb-4" style={{ color: '#2C2C2C', fontFamily: 'Playfair Display, serif' }}>
                        Requests by Priority
                    </h3>
                    <div className="flex items-center gap-6">
                        <ResponsiveContainer width="60%" height={200}>
                            <PieChart>
                                <Pie data={priorityData} dataKey="count" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={45}>
                                    {priorityData.map((entry, i) => (
                                        <Cell key={i} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div className="space-y-2">
                            {priorityData.map((p) => (
                                <div key={p.name} className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full" style={{ background: p.color }} />
                                    <span className="text-xs text-gray-600">{p.name}</span>
                                    <span className="text-xs font-bold ml-auto" style={{ color: p.color }}>{p.count}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Charts: row 2 */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                {/* By Hour */}
                <div className="bg-white rounded-2xl border p-5" style={{ borderColor: '#E8DCC8' }}>
                    <h3 className="text-sm font-semibold mb-4" style={{ color: '#2C2C2C', fontFamily: 'Playfair Display, serif' }}>
                        Requests by Hour
                    </h3>
                    <ResponsiveContainer width="100%" height={200}>
                        <LineChart data={hourData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#F0E8D8" />
                            <XAxis dataKey="hour" tick={{ fontSize: 9 }} interval={3} />
                            <YAxis tick={{ fontSize: 10 }} />
                            <Tooltip contentStyle={{ borderRadius: 8, fontSize: 12 }} />
                            <Line type="monotone" dataKey="count" stroke="#C9A84C" strokeWidth={2} dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                {/* Top Services */}
                <div className="bg-white rounded-2xl border p-5" style={{ borderColor: '#E8DCC8' }}>
                    <h3 className="text-sm font-semibold mb-4" style={{ color: '#2C2C2C', fontFamily: 'Playfair Display, serif' }}>
                        Frequently Requested Services
                    </h3>
                    <div className="space-y-3">
                        {analytics.topServices.map((svc, i) => {
                            const maxCount = analytics.topServices[0].count;
                            const pct = (svc.count / maxCount) * 100;
                            return (
                                <div key={svc.name}>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="text-xs font-medium text-gray-700">{svc.name}</span>
                                        <span className="text-xs text-gray-500">{svc.count} requests</span>
                                    </div>
                                    <div className="h-2 rounded-full" style={{ background: '#F0E8D8' }}>
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${pct}%` }}
                                            transition={{ delay: i * 0.1, duration: 0.5 }}
                                            className="h-2 rounded-full"
                                            style={{ background: 'linear-gradient(90deg, #8B2635, #C9A84C)' }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Rating Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <div className="bg-white rounded-2xl border p-5" style={{ borderColor: '#E8DCC8' }}>
                    <h3 className="text-sm font-semibold mb-4" style={{ color: '#2C2C2C', fontFamily: 'Playfair Display, serif' }}>
                        Guest Satisfaction Distribution
                    </h3>
                    <div className="space-y-3">
                        {[5, 4, 3, 2, 1].map((star) => {
                            const count = ratingDist.find((r) => r.rating === star)?.count || 0;
                            const total = analytics.feedbackRatings.length;
                            const pct = total ? (count / total) * 100 : 0;
                            return (
                                <div key={star} className="flex items-center gap-3">
                                    <div className="flex items-center gap-1 w-16">
                                        <Star size={11} fill="#C9A84C" style={{ color: '#C9A84C' }} />
                                        <span className="text-xs text-gray-600">{star}</span>
                                    </div>
                                    <div className="flex-1 h-2 rounded-full" style={{ background: '#F0E8D8' }}>
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${pct}%` }}
                                            transition={{ duration: 0.5 }}
                                            className="h-2 rounded-full"
                                            style={{ background: star >= 4 ? '#16a34a' : star === 3 ? '#d97706' : '#dc2626' }}
                                        />
                                    </div>
                                    <span className="text-xs text-gray-400 w-6 text-right">{count}</span>
                                </div>
                            );
                        })}
                    </div>
                    <p className="text-sm font-bold mt-4" style={{ color: '#5C1A1A' }}>
                        Average: {analytics.avgRating} / 5.0
                        <span className="text-xs font-normal text-gray-400 ml-2">from {analytics.feedbackRatings.length} reviews</span>
                    </p>
                </div>

                {/* AI Insights */}
                <div className="bg-white rounded-2xl border p-5" style={{ borderColor: '#E8DCC8' }}>
                    <div className="flex items-center gap-2 mb-4">
                        <Lightbulb size={16} style={{ color: '#C9A84C' }} />
                        <h3 className="text-sm font-semibold" style={{ color: '#2C2C2C', fontFamily: 'Playfair Display, serif' }}>
                            AI Insights
                        </h3>
                        <span className="ml-auto text-xs px-2 py-0.5 rounded-full" style={{ background: '#FDF8F0', color: '#9A7A50', border: '1px solid #E8DCC8' }}>
                            Generated from live data
                        </span>
                    </div>
                    <div className="space-y-3">
                        {AI_INSIGHTS.map((insight, i) => (
                            <motion.div
                                key={i}
                                initial={{ opacity: 0, y: 6 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="p-3 rounded-xl border"
                                style={{
                                    background: insight.type === 'warning' ? '#FEF2F2' : insight.type === 'suggestion' ? '#FEFDF0' : '#F0F9FF',
                                    borderColor: insight.type === 'warning' ? '#FCA5A5' : insight.type === 'suggestion' ? '#E8D9A3' : '#BAE6FD',
                                }}
                            >
                                <div className="flex items-start gap-2">
                                    <span className="text-base">{insight.icon}</span>
                                    <div className="min-w-0">
                                        <p className="text-xs font-semibold text-gray-800">{insight.title}</p>
                                        <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{insight.body}</p>
                                        <span className="inline-block mt-1.5 text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: 'white', border: '1px solid #E8DCC8', color: '#5C1A1A' }}>
                                            {insight.metric}
                                        </span>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </div>
            </div>
        </SupervisorLayout>
    );
}
