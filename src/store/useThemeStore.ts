import { Alert } from "react-native";
import { create } from "zustand";
import { UserService } from "../services/user/user";
import { useAuthStore } from "./useAuthStore";

let themeSeq = 0;

interface ThemeState {
  isDarkMode: boolean;
  setDarkMode: (isDark: boolean) => void;
  toggleTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
  isDarkMode: false,
  setDarkMode: (isDark: boolean) => {
    themeSeq += 1;
    set({ isDarkMode: isDark });
  },
  toggleTheme: async () => {
    const seq = ++themeSeq;
    const previous = get().isDarkMode;
    const nextDarkMode = !previous;
    set({ isDarkMode: nextDarkMode });

    const activeSession = useAuthStore.getState().session;
    if (!activeSession?.access_token) {
      return;
    }

    try {
      await UserService.updateProfile({
        theme_mode: nextDarkMode ? "dark" : "light",
      });
    } catch (e) {
      console.error("[THEME STORE] Failed to save theme preference:", e);
      if (seq !== themeSeq) return;
      set({ isDarkMode: previous });
      Alert.alert(
        "Could not save appearance",
        "We couldn't update your theme setting right now. Please try again.",
      );
    }
  },
}));
