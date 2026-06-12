import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';

const AI_INSIGHTS_KEY = 'show_ai_insights';

interface SettingsState {
    showAiInsights: boolean;
    loadSettings: () => Promise<void>;
    setAiInsights: (show: boolean) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
    showAiInsights: false,
    loadSettings: async () => {
        try {
            const raw = await SecureStore.getItemAsync(AI_INSIGHTS_KEY);
            if (raw !== null) {
                set({ showAiInsights: raw === 'true' });
            }
        } catch (e) {
            console.error('[SETTINGS STORE] Failed to load settings:', e);
        }
    },
    setAiInsights: async (show: boolean) => {
        try {
            await SecureStore.setItemAsync(AI_INSIGHTS_KEY, show ? 'true' : 'false');
            set({ showAiInsights: show });
        } catch (e) {
            console.error('[SETTINGS STORE] Failed to save settings:', e);
        }
    }
}));
