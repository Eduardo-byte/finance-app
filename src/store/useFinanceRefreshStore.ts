import { create } from "zustand";

interface FinanceRefreshState {
  refreshVersion: number;
  lastUpdatedDomain: string | null;
  triggerRefresh: (domain?: string) => void;
}

/**
 * Lightweight app-wide refresh signal triggered whenever an AI confirmation
 * succeeds (or a modal mutates financial records) so Dashboard and Money Hub
 * screens automatically reload live Supabase Cloud data without manual pull-to-refresh.
 */
export const useFinanceRefreshStore = create<FinanceRefreshState>((set) => ({
  refreshVersion: 0,
  lastUpdatedDomain: null,
  triggerRefresh: (domain?: string) =>
    set((state) => ({
      refreshVersion: state.refreshVersion + 1,
      lastUpdatedDomain: domain ?? null,
    })),
}));
