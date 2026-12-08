import React, { useEffect } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { useAuthStore } from "./src/store/useAuthStore";
import { useSettingsStore } from "./src/store/useSettingsStore";
import { useThemeStore } from "./src/store/useThemeStore";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { StatusBar } from "expo-status-bar";
import { checkAndApplyOtaUpdate } from "./src/utils/checkOtaUpdate";

export default function App() {
  const loadPersistedSession = useAuthStore(
    (state) => state.loadPersistedSession,
  );
  const isAuthLoading = useAuthStore((state) => state.isLoading);
  const sessionUserId = useAuthStore((state) => state.session?.user?.id ?? null);
  const loadSettings = useSettingsStore((state) => state.loadSettings);
  const resetSettings = useSettingsStore((state) => state.resetSettings);
  const isDarkMode = useThemeStore((state) => state.isDarkMode);

  useEffect(() => {
    loadPersistedSession();
    void checkAndApplyOtaUpdate();
  }, [loadPersistedSession]);

  useEffect(() => {
    if (isAuthLoading) return;
    if (sessionUserId) {
      void loadSettings();
    } else {
      resetSettings();
    }
  }, [isAuthLoading, sessionUserId, loadSettings, resetSettings]);

  return (
    <NavigationContainer>
      <RootNavigator />
      <StatusBar style={isDarkMode ? "light" : "dark"} />
    </NavigationContainer>
  );
}
