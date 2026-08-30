'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/lib/auth-context';
import { GuestLayout } from '@/components/layout/guest-layout';
import { useRouter } from 'next/navigation';
import { classifyGuestRequest } from '@/lib/ai/classifier';
import { createGuestRequestByAI } from '@/lib/api/server-actions';
import { createClient } from '@/lib/supabase/client';
import type { Room } from '@/lib/types/database';
import {
    Bed, Utensils, Wrench, Car, WashingMachine, UtensilsCrossed, Sparkles, Package,
    Loader2, CheckCircle2, ChevronRight, Zap, AlertCircle
} from 'lucide-react';
import { HospiqLoading } from '@/components/ui/hospiq-loading';
import { PriorityBadge } from '@/components/ui/priority-badge';

const SERVICE_CATEGORIES = [
    { id: 'housekeeping', label: 'Housekeeping', icon: Bed, color: '#8B6914', bg: '#FEF9EE', example: 'I need my room cleaned and fresh towels brought.' },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench, color: '#B91C1C', bg: '#FEF2F2', example: 'The AC in my room is not working.' },
    { id: 'room-service', label: 'Room Service', icon: Utensils, color: '#0F766E', bg: '#F0FDFA', example: 'Please send breakfast to my room.' },
    { id: 'transportation', label: 'Transportation', icon: Car, color: '#1D4ED8', bg: '#EFF6FF', example: 'I need a taxi to the airport.' },
    { id: 'laundry', label: 'Laundry', icon: WashingMachine, color: '#BE185D', bg: '#FDF2F8', example: 'Please pick up my laundry.' },
    { id: 'restaurant', label: 'Restaurant', icon: UtensilsCrossed, color: '#7C3AED', bg: '#F5F3FF', example: 'Book a table for 2 at the restaurant.' },
    { id: 'concierge', label: 'Concierge', icon: Sparkles, color: '#9A3412', bg: '#FFF7ED', example: 'What are the best places to visit nearby?' },
    { id: 'amenities', label: 'Amenities', icon: Package, color: '#166534', bg: '#F0FDF4', example: 'How do I book the spa?' },
];

type FlowStep = 'form' | 'analyzing' | 'classified' | 'confirmed';

export default function GuestPage() {
    const { user, role, isLoading } = useAuth();
    const router = useRouter();
    const [guest, setGuest] = useState<{ id: string, room_number: string } | null>(null);
    const [description, setDescription] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
    const [step, setStep] = useState<FlowStep>('form');
    // Using simple any typing for classification to avoid extracting the Type again from the AI module unnecessarily
    const [classification, setClassification] = useState<any | null>(null);
    const [newRequestId, setNewRequestId] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!isLoading && !user) {
            router.push('/login');
            return;
        }
        if (!isLoading && user && role) {
            if (role === 'admin') { router.replace('/admin'); return; }
            if (role === 'supervisor') { router.replace('/dashboard'); return; }
            if (role === 'staff') { router.replace('/staff'); return; }

            // Pull real room assignment directly from Supabase
            const fetchGuestInfo = async () => {
                const supabase = createClient();
                const { data } = await supabase.from('rooms').select('room_number').eq('current_guest_id', user.id).single();
                setGuest({ id: user.id, room_number: data?.room_number || 'Unassigned' });
            };
            fetchGuestInfo();
        }
    }, [user, role, isLoading, router]);

    const handleCategoryClick = (cat: typeof SERVICE_CATEGORIES[0]) => {
        setSelectedCategory(cat.id);
        if (!description) setDescription(cat.example);
    };

    if (isLoading) {
        return <HospiqLoading message="Loading your guest workspace..." />;
    }

    if (!user) return null;

    const handleSubmit = async () => {
        if (!description.trim() || !guest) return;
        setError(null);
        setStep('analyzing');

        // Simulate AI processing delay (genuine classification happening)
        await new Promise((r) => setTimeout(r, 1800));

        const result = classifyGuestRequest(description);
        setClassification(result);
        setStep('classified');
    };

    const handleConfirm = async () => {
        if (!user || !classification) return;

        try {
            const request = await createGuestRequestByAI({
                room_id: guest?.room_number, // We should theoretically map this to a real room_id, but the action takes room_number for now or null
                title: selectedCategory || 'Service Request',
                description,
                department_name: classification.department,
                suggested_priority: classification.priority,
            });

            setNewRequestId(request.id);
            setStep('confirmed');
        } catch (err) {
            console.error(err);
            setError("Failed to create request securely.");
            setStep('form');
        }
    };

    const handleNewRequest = () => {
        setDescription('');
        setSelectedCategory(null);
        setClassification(null);
        setNewRequestId(null);
        setStep('form');
    };

    if (!user || !guest) return null;

    return (
        <GuestLayout>
            <div className="max-w-4xl mx-auto px-4 py-8">
                <AnimatePresence mode="wait">

                    {/* STEP: FORM */}
                    {step === 'form' && (
                        <motion.div
                            key="form"
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -16 }}
                            transition={{ duration: 0.4 }}
                        >
                            {/* Hero */}
                            <div className="text-center mb-10">
                                <motion.div
                                    initial={{ opacity: 0, y: 8 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: 0.1 }}
                                >
                                    <p className="text-sm tracking-widest uppercase mb-3" style={{ color: '#C9A84C', fontFamily: 'Inter' }}>
                                        Welcome back, {user.full_name.split(' ')[0]}
                                    </p>
                                    <h1 className="text-4xl font-bold mb-3" style={{ fontFamily: 'Playfair Display, serif', color: '#5C1A1A' }}>
                                        How may we assist you?
                                    </h1>
                                    <p style={{ color: '#9A7A50', fontFamily: 'Inter' }}>
                                        Tell us what you need. We'll take care of the rest.
                                    </p>
                                    <div className="mt-2 text-sm font-medium" style={{ color: '#4A4A4A' }}>
                                        Room {guest.room_number}
                                    </div>
                                </motion.div>
                            </div>

                            {/* Service Categories */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
                                {SERVICE_CATEGORIES.map((cat, i) => (
                                    <motion.button
                                        key={cat.id}
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.15 + i * 0.05 }}
                                        onClick={() => handleCategoryClick(cat)}
                                        whileHover={{ y: -2 }}
                                        whileTap={{ scale: 0.97 }}
                                        className="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 cursor-pointer transition-all"
                                        style={{
                                            background: selectedCategory === cat.id ? cat.bg : 'white',
                                            borderColor: selectedCategory === cat.id ? cat.color : '#E8DCC8',
                                            boxShadow: selectedCategory === cat.id ? `0 4px 16px ${cat.color}25` : '0 1px 4px rgba(0,0,0,0.05)',
                                        }}
                                    >
                                        <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: cat.bg }}>
                                            <cat.icon size={20} style={{ color: cat.color }} />
                                        </div>
                                        <span className="text-xs font-semibold text-center" style={{ color: '#2C2C2C' }}>{cat.label}</span>
                                    </motion.button>
                                ))}
                            </div>

                            {/* Request Text */}
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.5 }}
                                className="bg-white rounded-2xl border p-6"
                                style={{ borderColor: '#E8DCC8', boxShadow: '0 4px 20px rgba(92,26,26,0.06)' }}
                            >
                                <label className="block text-sm font-semibold mb-3" style={{ color: '#2C2C2C' }}>
                                    Describe what you need
                                </label>
                                <textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="The AC in my room isn't working and the room is getting very hot."
                                    rows={4}
                                    className="w-full resize-none rounded-xl border p-4 text-sm outline-none transition-all"
                                    style={{
                                        borderColor: description ? '#C9A84C' : '#E8DCC8',
                                        background: '#FEFDF8',
                                        color: '#2C2C2C',
                                        fontFamily: 'Inter',
                                        boxShadow: description ? '0 0 0 3px rgba(201,168,76,0.15)' : 'none',
                                    }}
                                />

                                {error && (
                                    <div className="flex items-center gap-2 mt-3 text-sm text-red-600">
                                        <AlertCircle size={14} />
                                        {error}
                                    </div>
                                )}

                                <div className="flex items-center justify-between mt-4">
                                    <p className="text-xs" style={{ color: '#9A7A50' }}>
                                        {description.length > 0 ? `${description.length} characters` : 'Be as detailed as possible'}
                                    </p>
                                    <motion.button
                                        onClick={handleSubmit}
                                        disabled={!description.trim()}
                                        whileHover={description.trim() ? { scale: 1.01 } : {}}
                                        whileTap={description.trim() ? { scale: 0.98 } : {}}
                                        className="btn-primary flex items-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        <Zap size={15} />
                                        Request Assistance
                                        <ChevronRight size={15} />
                                    </motion.button>
                                </div>
                            </motion.div>
                        </motion.div>
                    )}

                    {/* STEP: ANALYZING */}
                    {step === 'analyzing' && (
                        <motion.div
                            key="analyzing"
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.96 }}
                            className="flex flex-col items-center justify-center py-20 text-center"
                        >
                            <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6" style={{ background: 'linear-gradient(135deg, #8B2635, #5C1A1A)' }}>
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                                >
                                    <Zap size={32} className="text-amber-300" />
                                </motion.div>
                            </div>
                            <h2 className="text-2xl font-semibold mb-3" style={{ fontFamily: 'Playfair Display, serif', color: '#5C1A1A' }}>
                                AI is understanding your request
                            </h2>
                            <p style={{ color: '#9A7A50' }}>Classifying category, priority, department and staff…</p>

                            {/* Progress steps */}
                            <div className="mt-8 space-y-3 w-64">
                                {['Analyzing request text', 'Determining priority', 'Selecting department', 'Recommending staff'].map((step, i) => (
                                    <motion.div
                                        key={step}
                                        initial={{ opacity: 0, x: -16 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: i * 0.35 }}
                                        className="flex items-center gap-3 text-sm"
                                        style={{ color: '#9A7A50' }}
                                    >
                                        <motion.div
                                            animate={{ scale: [1, 1.2, 1] }}
                                            transition={{ delay: i * 0.35, duration: 0.4 }}
                                        >
                                            <CheckCircle2 size={16} style={{ color: '#C9A84C' }} />
                                        </motion.div>
                                        {step}
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* STEP: CLASSIFIED */}
                    {step === 'classified' && classification && (
                        <motion.div
                            key="classified"
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -16 }}
                            className="max-w-2xl mx-auto"
                        >
                            <div className="text-center mb-8">
                                <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: '#F0FDF4' }}>
                                    <CheckCircle2 size={32} style={{ color: '#16a34a' }} />
                                </div>
                                <h2 className="text-2xl font-bold mb-2" style={{ fontFamily: 'Playfair Display, serif', color: '#2C2C2C' }}>
                                    Request Ready for Submission
                                </h2>
                                <p style={{ color: '#9A7A50' }}>Our AI has classified your request. Please review before confirming.</p>
                            </div>

                            {/* Request summary */}
                            <div className="bg-white rounded-2xl border p-6 mb-4" style={{ borderColor: '#E8DCC8' }}>
                                <p className="text-sm font-medium text-gray-500 mb-2">Your request</p>
                                <p className="text-sm text-gray-800 leading-relaxed bg-amber-50 rounded-xl p-3 italic">
                                    "{description}"
                                </p>
                            </div>

                            {/* AI Classification Card */}
                            <div className="bg-white rounded-2xl border p-6 mb-4" style={{ borderColor: '#C9A84C', boxShadow: '0 4px 20px rgba(201,168,76,0.1)' }}>
                                <div className="flex items-center gap-2 mb-4">
                                    <Zap size={16} style={{ color: '#C9A84C' }} />
                                    <span className="text-sm font-semibold" style={{ color: '#2C2C2C' }}>AI Classification</span>
                                    <span className="ml-auto text-xs font-medium px-2 py-0.5 rounded-full" style={{ background: '#F0FDF4', color: '#16a34a' }}>
                                        {Math.round(classification.confidence * 100)}% confidence
                                    </span>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Category</p>
                                        <p className="font-semibold text-sm" style={{ color: '#2C2C2C' }}>{classification.category}</p>
                                        <p className="text-xs text-gray-400">{classification.subcategory}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Priority</p>
                                        <PriorityBadge priority={classification.priority} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Department</p>
                                        <p className="font-semibold text-sm" style={{ color: '#2C2C2C' }}>{classification.department}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 mb-1">Response time</p>
                                        <p className="font-semibold text-sm" style={{ color: '#2C2C2C' }}>
                                            {classification.priority === 'CRITICAL' ? '5 min' :
                                                classification.priority === 'HIGH' ? '15 min' :
                                                    classification.priority === 'MEDIUM' ? '30 min' : '60 min'}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-4 p-3 rounded-xl" style={{ background: '#FDF8F0', border: '1px solid #E8DCC8' }}>
                                    <p className="text-xs text-gray-500 mb-1">AI Reasoning</p>
                                    <p className="text-xs text-gray-700 leading-relaxed">{classification.reasoning}</p>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="flex gap-3">
                                <button
                                    onClick={handleNewRequest}
                                    className="flex-1 py-3 rounded-xl border text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors"
                                    style={{ borderColor: '#E8DCC8' }}
                                >
                                    Edit Request
                                </button>
                                <motion.button
                                    onClick={handleConfirm}
                                    whileHover={{ scale: 1.01 }}
                                    whileTap={{ scale: 0.98 }}
                                    className="flex-1 btn-primary flex items-center justify-center gap-2"
                                >
                                    <CheckCircle2 size={16} />
                                    Confirm & Submit
                                </motion.button>
                            </div>
                        </motion.div>
                    )}

                    {/* STEP: CONFIRMED */}
                    {step === 'confirmed' && (
                        <motion.div
                            key="confirmed"
                            initial={{ opacity: 0, scale: 0.96 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="flex flex-col items-center justify-center py-16 text-center max-w-md mx-auto"
                        >
                            <motion.div
                                initial={{ scale: 0 }}
                                animate={{ scale: 1 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                                className="w-20 h-20 rounded-full flex items-center justify-center mb-6"
                                style={{ background: 'linear-gradient(135deg, #8B2635, #5C1A1A)' }}
                            >
                                <CheckCircle2 size={36} className="text-amber-200" />
                            </motion.div>

                            <h2 className="text-2xl font-bold mb-3" style={{ fontFamily: 'Playfair Display, serif', color: '#5C1A1A' }}>
                                Request Submitted!
                            </h2>
                            <p className="mb-2" style={{ color: '#9A7A50' }}>
                                Our team has been notified and a staff member has been assigned.
                            </p>
                            {classification && (
                                <p className="text-sm mb-6" style={{ color: '#9A7A50' }}>
                                    Estimated response: <strong style={{ color: '#5C1A1A' }}>
                                        {classification.priority === 'CRITICAL' ? '5 minutes' :
                                            classification.priority === 'HIGH' ? '15 minutes' :
                                                classification.priority === 'MEDIUM' ? '30 minutes' : '60 minutes'}
                                    </strong>
                                </p>
                            )}

                            <div className="flex flex-col sm:flex-row gap-3 w-full">
                                <button
                                    onClick={() => router.push('/guest/requests')}
                                    className="flex-1 btn-primary flex items-center justify-center gap-2"
                                >
                                    Track My Request
                                </button>
                                <button
                                    onClick={handleNewRequest}
                                    className="flex-1 py-3 rounded-xl border text-sm font-medium hover:bg-gray-50 transition-colors"
                                    style={{ borderColor: '#E8DCC8', color: '#5C1A1A' }}
                                >
                                    New Request
                                </button>
                            </div>
                        </motion.div>
                    )}

                </AnimatePresence>
            </div>
        </GuestLayout>
    );
}
