'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { SupervisorLayout } from '@/components/layout/supervisor-layout';
import { useRouter } from 'next/navigation';
import { getDepartments, getStaffAvailability } from '@/lib/api/client-queries';
import type { Department, StaffAvailability } from '@/lib/types/database';
import {
    Settings, Users, Building2, Clock, ChevronRight, CheckCircle2, Loader2, User
} from 'lucide-react';

const SLA_RULES = [
    { priority: 'CRITICAL', category: 'Emergency', minutes: 5 },
    { priority: 'HIGH', category: 'Maintenance (AC, Plumbing, Electrical)', minutes: 15 },
    { priority: 'MEDIUM', category: 'Housekeeping, Room Service, Laundry', minutes: 30 },
    { priority: 'LOW', category: 'Concierge, Restaurant, Amenities', minutes: 60 },
];

export default function AdminPage() {
    const { user, isLoading: authLoading } = useAuth();
    const router = useRouter();
    const [activeTab, setActiveTab] = useState('departments');
    const [saved, setSaved] = useState(false);

    const [departments, setDepartments] = useState<Department[]>([]);
    const [staffList, setStaffList] = useState<StaffAvailability[]>([]);
    const [isLoadingData, setIsLoadingData] = useState(true);

    useEffect(() => {
        if (!authLoading && !user) {
            router.push('/login');
            return;
        }
    }, [user, authLoading, router]);

    useEffect(() => {
        async function load() {
            if (!user) return;
            const depts = await getDepartments();
            const staff = await getStaffAvailability();
            setDepartments(depts);
            setStaffList(staff);
            setIsLoadingData(false);
        }
        load();
    }, [user]);

    if (authLoading || isLoadingData) {
        return (
            <div className="min-h-screen bg-brand-ivory flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-brand-burgundy" />
            </div>
        );
    }

    if (!user) return null;

    const handleSave = () => {
        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    const tabs = [
        { id: 'departments', label: 'Departments', icon: Building2 },
        { id: 'staff', label: 'Staff', icon: Users },
        { id: 'sla', label: 'SLA Rules', icon: Clock },
        { id: 'settings', label: 'Hotel Settings', icon: Settings },
    ];

    return (
        <SupervisorLayout>
            <div className="mb-8">
                <h1 className="text-3xl font-bold mb-1" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>
                    Administration
                </h1>
                <p className="text-sm" style={{ color: '#9A7A50' }}>Manage hotel configuration · The Heritage Palace</p>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-8 border-b pb-0" style={{ borderColor: '#E8DCC8' }}>
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className="flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors"
                        style={{
                            borderColor: activeTab === tab.id ? '#8B2635' : 'transparent',
                            color: activeTab === tab.id ? '#8B2635' : '#9A7A50',
                        }}
                    >
                        <tab.icon size={15} />
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Departments Tab */}
            {activeTab === 'departments' && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        {departments.map((dept, i) => {
                            const staffCount = staffList.filter((s) => s.staff?.department_id === dept.id).length;
                            return (
                                <motion.div
                                    key={dept.id}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.06 }}
                                    className="bg-white rounded-2xl border p-5"
                                    style={{ borderColor: '#E8DCC8' }}
                                >
                                    <div className="flex items-center gap-3 mb-3">
                                        <div className="w-10 h-10 rounded-full flex items-center justify-center text-[#8B2635] bg-[#FDF8F0]">
                                            <Building2 size={20} />
                                        </div>
                                        <div>
                                            <p className="font-semibold text-sm" style={{ color: '#2C2C2C' }}>{dept.name}</p>
                                            <p className="text-xs text-gray-400">
                                                {staffCount} active staff
                                            </p>
                                        </div>
                                    </div>
                                    <div className="h-1 rounded-full bg-[#8B2635]" />
                                </motion.div>
                            );
                        })}
                    </div>
                    {departments.length === 0 && (
                        <div className="text-center py-12 bg-white rounded-2xl border" style={{ borderColor: '#E8DCC8' }}>
                            <Building2 size={24} className="mx-auto mb-2 text-gray-300" />
                            <p className="text-gray-400 text-sm">No departments configured in the database</p>
                        </div>
                    )}
                    <p className="text-xs text-gray-400 mt-4">
                        Full department CRUD management would be available in the production version.
                    </p>
                </motion.div>
            )}

            {/* Staff Tab */}
            {activeTab === 'staff' && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: '#E8DCC8' }}>
                        <div className="px-5 py-3 border-b" style={{ borderColor: '#F0E8D8', background: '#FDF8F0' }}>
                            <p className="text-sm font-semibold" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>Staff Directory</p>
                        </div>
                        <div className="divide-y" style={{ borderColor: '#F0E8D8' }}>
                            {staffList.length === 0 && (
                                <div className="text-center py-8">
                                    <p className="text-gray-400 text-sm">No live staff availability records tracking.</p>
                                </div>
                            )}
                            {staffList.map((s, i) => (
                                <motion.div
                                    key={s.id}
                                    initial={{ opacity: 0, x: -8 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: i * 0.05 }}
                                    className="flex items-center gap-4 px-5 py-4"
                                >
                                    <div className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0" style={{ background: '#8B2635' }}>
                                        {s.staff?.full_name?.charAt(0) || 'U'}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm font-medium text-gray-800">{s.staff?.full_name}</p>
                                        <p className="text-xs text-gray-400">{(s.staff as any)?.department?.name || 'Unassigned'} · Logged in</p>
                                    </div>
                                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.status === 'AVAILABLE' ? 'bg-green-50 text-green-700 border border-green-200' : 'bg-yellow-50 text-yellow-700 border border-yellow-200'}`}>
                                        {s.status}
                                    </span>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            )}

            {/* SLA Rules Tab */}
            {activeTab === 'sla' && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="bg-white rounded-2xl border overflow-hidden" style={{ borderColor: '#E8DCC8' }}>
                        <div className="px-5 py-3 border-b" style={{ borderColor: '#F0E8D8', background: '#FDF8F0' }}>
                            <p className="text-sm font-semibold" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>SLA Configuration</p>
                        </div>
                        <div className="p-5 space-y-4">
                            {SLA_RULES.map((rule, i) => (
                                <div key={rule.priority} className="flex items-center gap-4 p-4 rounded-xl border" style={{ borderColor: '#F0E8D8', background: '#FEFDF8' }}>
                                    <div className={`w-3 h-3 rounded-full flex-shrink-0 ${rule.priority === 'CRITICAL' ? 'bg-red-500' : rule.priority === 'HIGH' ? 'bg-orange-500' : rule.priority === 'MEDIUM' ? 'bg-amber-500' : 'bg-green-500'}`} />
                                    <div className="flex-1">
                                        <p className="text-sm font-semibold" style={{ color: '#2C2C2C' }}>{rule.priority}</p>
                                        <p className="text-xs text-gray-400">{rule.category}</p>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <input
                                            type="number"
                                            defaultValue={rule.minutes}
                                            className="w-16 border rounded-lg px-2 py-1 text-sm text-center outline-none"
                                            style={{ borderColor: '#E8DCC8' }}
                                        />
                                        <span className="text-xs text-gray-500">minutes</span>
                                    </div>
                                </div>
                            ))}
                            <button
                                onClick={handleSave}
                                className="btn-primary flex items-center gap-2"
                            >
                                {saved ? <><CheckCircle2 size={14} /> Saved!</> : 'Save SLA Rules'}
                            </button>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
                    <div className="bg-white rounded-2xl border p-6 max-w-lg" style={{ borderColor: '#E8DCC8' }}>
                        <h3 className="font-semibold mb-4" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>Hotel Settings</h3>
                        <div className="space-y-4">
                            {[
                                { label: 'Hotel Name', value: 'The Heritage Palace' },
                                { label: 'Location', value: 'Jaipur, Rajasthan' },
                                { label: 'Total Rooms', value: '128' },
                                { label: 'Auto-assignment', value: 'Enabled' },
                                { label: 'AI Engine', value: 'Production (Deterministic Postgres)' },
                            ].map((setting) => (
                                <div key={setting.label} className="flex items-center justify-between py-3 border-b" style={{ borderColor: '#F0E8D8' }}>
                                    <span className="text-sm text-gray-500">{setting.label}</span>
                                    <span className="text-sm font-medium" style={{ color: '#2C2C2C' }}>{setting.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            )}
        </SupervisorLayout>
    );
}
