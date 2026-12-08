import React, { useEffect, useRef } from "react";
import { AppState, AppStateStatus, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { useAuthStore } from "./src/store/useAuthStore";
import { useSettingsStore } from "./src/store/useSettingsStore";
import { useThemeStore } from "./src/store/useThemeStore";
import { RootNavigator } from "./src/navigation/RootNavigator";
import { StatusBar } from "expo-status-bar";
import { checkAndApplyOtaUpdate } from "./src/utils/checkOtaUpdate";
import { shouldTriggerBackgroundLock } from "./src/services/auth/biometricAuth";
import { BiometricEnrollPromptModal } from "./src/components/auth/BiometricEnrollPromptModal";
import { BiometricLockOverlay } from "./src/components/auth/BiometricLockOverlay";

export default function App() {
  const loadPersistedSession = useAuthStore(
    (state) => state.loadPersistedSession,
  );
  const isAuthLoading = useAuthStore((state) => state.isLoading);
  const sessionUserId = useAuthStore((state) => state.session?.user?.id ?? null);
  const appLockEnabled = useAuthStore((state) => state.appLockEnabled);
  const lockAppIfEnabled = useAuthStore((state) => state.lockAppIfEnabled);
  const loadSettings = useSettingsStore((state) => state.loadSettings);
  const resetSettings = useSettingsStore((state) => state.resetSettings);
  const isDarkMode = useThemeStore((state) => state.isDarkMode);

  const appStateRef = useRef<AppStateStatus>(AppState.currentState);
  const backgroundedAtRef = useRef<number | null>(null);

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

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (nextState) => {
      const prevState = appStateRef.current;
      appStateRef.current = nextState;

      if (nextState === "background") {
        backgroundedAtRef.current = Date.now();
        return;
      }

      if (prevState === "background" && nextState === "active") {
        if (
          shouldTriggerBackgroundLock(
            backgroundedAtRef.current,
            Date.now(),
            appLockEnabled,
          )
        ) {
          lockAppIfEnabled();
        }
        backgroundedAtRef.current = null;
      }
    });

    return () => {
      subscription.remove();
    };
  }, [appLockEnabled, lockAppIfEnabled]);

  return (
    <View style={{ flex: 1 }}>
      <NavigationContainer>
        <RootNavigator />
        <StatusBar style={isDarkMode ? "light" : "dark"} />
      </NavigationContainer>
      <BiometricEnrollPromptModal />
      <BiometricLockOverlay />
    </View>
  );
}
