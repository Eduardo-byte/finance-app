import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import AppLogger from "../utils/logger";

const SESSION_KEY = "user_session";

export interface User {
  id: string;
  email?: string;
  [key: string]: any;
}

export interface Session {
  access_token: string;
  refresh_token?: string;
  user: User;
  [key: string]: any;
}

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  setUser: (user: User | null) => void;
  setSession: (session: Session | null) => Promise<void>;
  loadPersistedSession: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  session: null,
  isLoading: true,
  setUser: (user) => {
    AppLogger.auth("Setting User:", user?.email);
    set({ user });
  },
  setSession: async (session) => {
    AppLogger.auth("Setting Session:", session ? "Active" : "None");
    try {
      if (session) {
        await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
        set({ session, user: session.user, isLoading: false });
      } else {
        await SecureStore.deleteItemAsync(SESSION_KEY);
        set({ session: null, user: null, isLoading: false });
      }
    } catch (e) {
      AppLogger.error("Error persisting auth session:", e);
      set({ session, user: session?.user ?? null, isLoading: false });
    }
  },
  loadPersistedSession: async () => {
    try {
      const raw = await SecureStore.getItemAsync(SESSION_KEY);
      if (raw) {
        const session = JSON.parse(raw);
        set({ session, user: session.user, isLoading: false });
        AppLogger.auth("Restored persisted session:", session?.user?.email);
      } else {
        set({ session: null, user: null, isLoading: false });
      }
    } catch (e) {
      AppLogger.error("Failed to load persisted session:", e);
      set({ session: null, user: null, isLoading: false });
    }
  },
  signOut: async () => {
    AppLogger.auth("User signing out (local cleanup)");
    try {
      await SecureStore.deleteItemAsync(SESSION_KEY);
    } catch (e) {
      AppLogger.error("Failed to delete secure session on signout:", e);
    }
    set({ user: null, session: null });
  },
}));
