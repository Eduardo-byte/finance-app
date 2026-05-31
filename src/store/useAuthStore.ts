import { create } from 'zustand';
import { supabase } from '../services/supabase';
import { Session, User } from '@supabase/supabase-js';
import AppLogger from '../utils/logger';

interface AuthState {
    user: User | null;
    session: Session | null;
    isLoading: boolean;
    setUser: (user: User | null) => void;
    setSession: (session: Session | null) => void;
    signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
    user: null,
    session: null,
    isLoading: true,
    setUser: (user) => {
        AppLogger.auth('Setting User:', user?.email);
        set({ user });
    },
    setSession: (session) => {
        AppLogger.auth('Setting Session:', session ? 'Active' : 'None');
        set({ session, user: session?.user ?? null, isLoading: false });
    },
    signOut: async () => {
        AppLogger.auth('User signing out');
        await supabase.auth.signOut();
        set({ user: null, session: null });
    },
}));
