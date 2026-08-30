'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import { SupervisorLayout } from '@/components/layout/supervisor-layout';
import { DEMO_STAFF, DEMO_DEPARTMENTS } from '@/lib/demo-store';
import { motion } from 'framer-motion';
import { Users, Activity } from 'lucide-react';

export default function DashboardStaffPage() {
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!user) { router.push('/'); return; }
    }, [user, router]);

    return (
        <SupervisorLayout>
            <div className="mb-8">
                <h1 className="text-3xl font-bold" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>
                    Staff Management
                </h1>
                <p className="text-sm mt-1" style={{ color: '#9A7A50' }}>Availability, workload and department overview</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {DEMO_DEPARTMENTS.map((dept) => {
                    const deptStaff = DEMO_STAFF.filter((s) => s.department_id === dept.id);
                    return (
                        <motion.div
                            key={dept.id}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-white rounded-2xl border overflow-hidden"
                            style={{ borderColor: '#E8DCC8' }}
                        >
                            <div className="flex items-center gap-3 px-5 py-4 border-b" style={{ borderColor: '#F0E8D8', background: '#FDF8F0' }}>
                                <span className="text-xl">{dept.icon}</span>
                                <div>
                                    <p className="font-semibold text-sm" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>{dept.name}</p>
                                    <p className="text-xs text-gray-400">{deptStaff.length} staff members</p>
                                </div>
                            </div>
                            <div className="divide-y" style={{ borderColor: '#F0E8D8' }}>
                                {deptStaff.length === 0 && (
                                    <p className="px-5 py-4 text-xs text-gray-400">No staff assigned</p>
                                )}
                                {deptStaff.map((s) => (
                                    <div key={s.id} className="flex items-center gap-3 px-5 py-3">
                                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0" style={{ background: dept.color }}>
                                            {s.user?.name?.charAt(0)}
                                        </div>
                                        <div className="flex-1">
                                            <p className="text-sm font-medium text-gray-800">{s.user?.name}</p>
                                            <p className="text-xs text-gray-400">Workload: {s.current_workload} tasks</p>
                                        </div>
                                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${s.status === 'available' ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'}`}>
                                            {s.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </SupervisorLayout>
    );
}
