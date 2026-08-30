'use client';

import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import type { User, UserRole } from '@/lib/types/database';
import { createClient } from '@/lib/supabase/client';

interface AuthContextValue {
    user: User | null;
    role: UserRole | null;
    isLoading: boolean;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Module-level singleton — never re-created on renders
const supabase = createClient();

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [role, setRole] = useState<UserRole | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    // Track in-flight profile fetches to prevent race conditions
    const fetchingRef = useRef(false);
    const initializedRef = useRef(false);

    async function fetchAndSetProfile(userId: string) {
        if (fetchingRef.current) return;
        fetchingRef.current = true;

        let retryCount = 0;
        let success = false;

        try {
            while (retryCount < 3 && !success) {
                const { data: profile, error } = await supabase
                    .from('profiles')
                    .select('id, email, full_name, role, created_at')
                    .eq('id', userId)
                    .single();

                if (error) {
                    // PGRST116 means zero rows found. This happens if the signup trigger is delayed, 
                    // or if RLS blocked us due to a missing session cookie sync.
                    console.error(`[AuthProvider] Profile fetch ${retryCount + 1} failed:`, error.message);
                    retryCount++;
                    if (retryCount < 3) {
                        // Wait increasingly longer to let the DB trigger or cookie sync finish
                        await new Promise(r => setTimeout(r, 500 * retryCount));
                        continue;
                    }

                    if (error.code === 'PGRST116') {
                        console.warn('[AuthProvider] Profile literally does not exist after 3 tries. Faking guest as last resort.');
                        setUser({ id: userId, email: '', name: 'Guest', role: 'guest', created_at: new Date().toISOString() });
                        setRole('guest');
                    }
                    break;
                }

                if (profile) {
                    success = true;
                    setUser({
                        id: profile.id,
                        email: profile.email,
                        name: profile.full_name,
                        role: profile.role,
                        created_at: profile.created_at,
                    });
                    setRole(profile.role);
                    break;
                }
            }
        } catch (err) {
            console.error('[AuthProvider] fetchAndSetProfile unexpected exception:', err);
        } finally {
            fetchingRef.current = false;
        }
    }

    useEffect(() => {
        if (initializedRef.current) return;
        initializedRef.current = true;

        let mounted = true;

        // 1. Initial Session Check (instead of waiting for INITIAL_SESSION event)
        supabase.auth.getSession().then(async ({ data: { session } }) => {
            if (!mounted) return;
            if (session?.user) {
                await fetchAndSetProfile(session.user.id);
            }
            if (mounted) setIsLoading(false);
        });

        // 2. Listen for subsequent auth state changes
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (!mounted) return;

            if (event === 'SIGNED_IN' && session?.user) {
                // Only re-fetch if we don't already have a profile loaded
                if (!fetchingRef.current && (!user || user.id !== session.user.id)) {
                    setIsLoading(true);
                    await fetchAndSetProfile(session.user.id);
                    if (mounted) setIsLoading(false);
                }
            } else if (event === 'SIGNED_OUT') {
                setUser(null);
                setRole(null);
                if (mounted) setIsLoading(false);
            }
        });

        return () => {
            mounted = false;
            initializedRef.current = false;
            subscription.unsubscribe();
        };
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

    const logout = async () => {
        setIsLoading(true);
        await supabase.auth.signOut();
        // SIGNED_OUT event above will clear user/role and set isLoading=false
    };

    return (
        <AuthContext.Provider value={{ user, role, isLoading, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
