import { create } from "zustand";
import * as SecureStore from "expo-secure-store";
import AppLogger from "../utils/logger";
import {
  authenticateWithBiometrics,
  BiometricCapability,
  BiometricIconKind,
  BiometricRestoreResult,
  clearBiometricVault,
  forgetDeviceBiometricsStorage,
  getBiometricCapability,
  readBiometricPrefs,
  readBiometricVaultSummary,
  saveBiometricVault,
  syncRotatedBiometricRefreshToken,
  unlockAndExchangeBiometricSession,
  writeBiometricPrefs,
} from "../services/auth/biometricAuth";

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

export interface SetSessionOptions {
  fromPasswordLogin?: boolean;
}

interface AuthState {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  biometricSignInEnabled: boolean;
  appLockEnabled: boolean;
  isAppLocked: boolean;
  showBiometricEnrollPrompt: boolean;
  biometricHasHardware: boolean;
  biometricIsEnrolled: boolean;
  biometricLabel: string;
  biometricIconKind: BiometricIconKind;
  savedBiometricEmail: string | null;
  hasBiometricVault: boolean;
  setUser: (user: User | null) => void;
  setSession: (
    session: Session | null,
    options?: SetSessionOptions,
  ) => Promise<void>;
  loadPersistedSession: () => Promise<void>;
  refreshBiometricState: () => Promise<BiometricCapability>;
  enableBiometricSignIn: (options?: {
    alsoEnableAppLock?: boolean;
  }) => Promise<{ success: boolean; message?: string }>;
  disableBiometricSignIn: () => Promise<void>;
  setAppLockEnabled: (
    enabled: boolean,
  ) => Promise<{ success: boolean; message?: string }>;
  dismissBiometricEnrollPrompt: () => Promise<void>;
  lockAppIfEnabled: () => void;
  unlockAppWithBiometrics: () => Promise<{
    success: boolean;
    cancelled: boolean;
    message?: string;
  }>;
  signInWithBiometrics: () => Promise<BiometricRestoreResult>;
  forgetDeviceBiometrics: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  session: null,
  isLoading: true,
  biometricSignInEnabled: false,
  appLockEnabled: false,
  isAppLocked: false,
  showBiometricEnrollPrompt: false,
  biometricHasHardware: false,
  biometricIsEnrolled: false,
  biometricLabel: "Fingerprint or Face",
  biometricIconKind: "fingerprint",
  savedBiometricEmail: null,
  hasBiometricVault: false,

  setUser: (user) => {
    AppLogger.auth("Setting User:", user?.email);
    set({ user });
  },

  refreshBiometricState: async () => {
    const [capability, prefs, vaultSummary] = await Promise.all([
      getBiometricCapability(),
      readBiometricPrefs(),
      readBiometricVaultSummary(),
    ]);

    const effectiveSignInEnabled =
      prefs.biometricSignInEnabled && vaultSummary.hasVault;
    const effectiveAppLock =
      effectiveSignInEnabled &&
      prefs.appLockEnabled &&
      capability.canUseBiometrics;

    set({
      biometricHasHardware: capability.hasHardware,
      biometricIsEnrolled: capability.isEnrolled,
      biometricLabel: capability.label,
      biometricIconKind: capability.iconKind,
      biometricSignInEnabled: effectiveSignInEnabled,
      appLockEnabled: effectiveAppLock,
      hasBiometricVault: vaultSummary.hasVault,
      savedBiometricEmail: vaultSummary.email,
    });

    return capability;
  },

  setSession: async (session, options) => {
    AppLogger.auth("Setting Session:", session ? "Active" : "None");
    try {
      if (session) {
        await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
        set({
          session,
          user: session.user,
          isLoading: false,
          isAppLocked: false,
        });

        await syncRotatedBiometricRefreshToken({
          refreshToken: session.refresh_token,
          userId: session.user.id,
          email: session.user.email,
        });

        if (options?.fromPasswordLogin && session.refresh_token) {
          const [capability, prefs, vault] = await Promise.all([
            getBiometricCapability(),
            readBiometricPrefs(),
            readBiometricVaultSummary(),
          ]);
          const alreadyEnabledForUser =
            prefs.biometricSignInEnabled &&
            vault.hasVault &&
            vault.userId === session.user.id;
          const alreadyDismissedForUser =
            prefs.dismissedPromptUserId === session.user.id;

          set({
            biometricHasHardware: capability.hasHardware,
            biometricIsEnrolled: capability.isEnrolled,
            biometricLabel: capability.label,
            biometricIconKind: capability.iconKind,
            biometricSignInEnabled: alreadyEnabledForUser,
            appLockEnabled: alreadyEnabledForUser && prefs.appLockEnabled,
            hasBiometricVault: vault.hasVault,
            savedBiometricEmail: vault.email,
            showBiometricEnrollPrompt:
              capability.canUseBiometrics &&
              !alreadyEnabledForUser &&
              !alreadyDismissedForUser,
          });
        }
      } else {
        await SecureStore.deleteItemAsync(SESSION_KEY);
        set({
          session: null,
          user: null,
          isLoading: false,
          isAppLocked: false,
          showBiometricEnrollPrompt: false,
        });
      }
    } catch (e) {
      AppLogger.error("Error persisting auth session:", e);
      set({
        session,
        user: session?.user ?? null,
        isLoading: false,
        isAppLocked: false,
      });
    }
  },

  loadPersistedSession: async () => {
    try {
      const [raw, capability, prefs, vaultSummary] = await Promise.all([
        SecureStore.getItemAsync(SESSION_KEY),
        getBiometricCapability(),
        readBiometricPrefs(),
        readBiometricVaultSummary(),
      ]);

      const effectiveSignInEnabled =
        prefs.biometricSignInEnabled && vaultSummary.hasVault;
      const effectiveAppLock =
        effectiveSignInEnabled &&
        prefs.appLockEnabled &&
        capability.canUseBiometrics;

      if (raw) {
        const session = JSON.parse(raw) as Session;
        set({
          session,
          user: session.user,
          isLoading: false,
          biometricHasHardware: capability.hasHardware,
          biometricIsEnrolled: capability.isEnrolled,
          biometricLabel: capability.label,
          biometricIconKind: capability.iconKind,
          biometricSignInEnabled: effectiveSignInEnabled,
          appLockEnabled: effectiveAppLock,
          hasBiometricVault: vaultSummary.hasVault,
          savedBiometricEmail: vaultSummary.email,
          isAppLocked: effectiveAppLock,
        });
        AppLogger.auth("Restored persisted session:", session?.user?.email);
      } else {
        set({
          session: null,
          user: null,
          isLoading: false,
          biometricHasHardware: capability.hasHardware,
          biometricIsEnrolled: capability.isEnrolled,
          biometricLabel: capability.label,
          biometricIconKind: capability.iconKind,
          biometricSignInEnabled: effectiveSignInEnabled,
          appLockEnabled: effectiveAppLock,
          hasBiometricVault: vaultSummary.hasVault,
          savedBiometricEmail: vaultSummary.email,
          isAppLocked: false,
        });
      }
    } catch (e) {
      AppLogger.error("Failed to load persisted session:", e);
      set({ session: null, user: null, isLoading: false, isAppLocked: false });
    }
  },

  enableBiometricSignIn: async (options) => {
    const session = get().session;
    const capability = await getBiometricCapability();

    set({
      biometricHasHardware: capability.hasHardware,
      biometricIsEnrolled: capability.isEnrolled,
      biometricLabel: capability.label,
      biometricIconKind: capability.iconKind,
    });

    if (!capability.hasHardware) {
      return {
        success: false,
        message: "This device does not have biometric unlock hardware.",
      };
    }

    if (!capability.isEnrolled) {
      return {
        success: false,
        message: `${capability.label} is not set up on this phone yet. Add a fingerprint, face unlock, or screen lock in your phone Settings first.`,
      };
    }

    if (!session?.refresh_token || !session.user?.id) {
      return {
        success: false,
        message:
          "Please sign out and sign in once with your email and password so Cadence can save a fresh encrypted session token.",
      };
    }

    const verify = await authenticateWithBiometrics(
      `Confirm ${capability.label} for Cadence`,
      capability.label,
    );
    if (!verify.success) {
      return {
        success: false,
        message: verify.errorMessage || "Verification was cancelled.",
      };
    }

    await saveBiometricVault({
      refreshToken: session.refresh_token,
      userId: session.user.id,
      email: session.user.email,
    });
    const nextAppLock =
      options?.alsoEnableAppLock !== undefined
        ? options.alsoEnableAppLock
        : get().appLockEnabled;
    await writeBiometricPrefs({
      biometricSignInEnabled: true,
      appLockEnabled: nextAppLock,
      dismissedPromptUserId: null,
    });

    set({
      biometricSignInEnabled: true,
      appLockEnabled: nextAppLock,
      hasBiometricVault: true,
      savedBiometricEmail: session.user.email || null,
      showBiometricEnrollPrompt: false,
    });
    return { success: true };
  },

  disableBiometricSignIn: async () => {
    await clearBiometricVault();
    await writeBiometricPrefs({
      biometricSignInEnabled: false,
      appLockEnabled: false,
    });
    set({
      biometricSignInEnabled: false,
      appLockEnabled: false,
      hasBiometricVault: false,
      savedBiometricEmail: null,
      isAppLocked: false,
    });
  },

  setAppLockEnabled: async (enabled) => {
    if (enabled && !get().biometricSignInEnabled) {
      const enabledResult = await get().enableBiometricSignIn({
        alsoEnableAppLock: true,
      });
      return enabledResult;
    }

    await writeBiometricPrefs({ appLockEnabled: enabled });
    set({
      appLockEnabled: enabled,
      ...(enabled ? {} : { isAppLocked: false }),
    });
    return { success: true };
  },

  dismissBiometricEnrollPrompt: async () => {
    const userId = get().user?.id ?? null;
    if (userId) {
      await writeBiometricPrefs({ dismissedPromptUserId: userId });
    }
    set({ showBiometricEnrollPrompt: false });
  },

  lockAppIfEnabled: () => {
    const state = get();
    if (
      state.session &&
      state.biometricSignInEnabled &&
      state.appLockEnabled &&
      state.biometricHasHardware &&
      state.biometricIsEnrolled
    ) {
      set({ isAppLocked: true });
    }
  },

  unlockAppWithBiometrics: async () => {
    const label = get().biometricLabel;
    const result = await authenticateWithBiometrics(
      `Unlock Cadence with ${label}`,
      label,
    );
    if (result.success) {
      set({ isAppLocked: false });
      return { success: true, cancelled: false };
    }
    return {
      success: false,
      cancelled: result.cancelled,
      message: result.errorMessage || undefined,
    };
  },

  signInWithBiometrics: async () => {
    const label = get().biometricLabel;
    const restored = await unlockAndExchangeBiometricSession(
      `Sign in to Cadence with ${label}`,
    );

    if (restored.status === "success" && restored.session) {
      const nextSession = restored.session as Session;
      await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(nextSession));
      set({
        session: nextSession,
        user: nextSession.user,
        isLoading: false,
        isAppLocked: false,
        showBiometricEnrollPrompt: false,
        biometricSignInEnabled: true,
        hasBiometricVault: true,
        savedBiometricEmail: nextSession.user?.email || null,
      });
      return restored;
    }

    if (restored.status === "session_expired" || restored.status === "missing_vault") {
      set({
        biometricSignInEnabled: false,
        appLockEnabled: false,
        hasBiometricVault: false,
        savedBiometricEmail: null,
      });
    }

    return restored;
  },

  forgetDeviceBiometrics: async () => {
    await forgetDeviceBiometricsStorage();
    set({
      biometricSignInEnabled: false,
      appLockEnabled: false,
      hasBiometricVault: false,
      savedBiometricEmail: null,
      isAppLocked: false,
      showBiometricEnrollPrompt: false,
    });
  },

  signOut: async () => {
    AppLogger.auth("User signing out (local cleanup)");
    try {
      await SecureStore.deleteItemAsync(SESSION_KEY);
    } catch (e) {
      AppLogger.error("Failed to delete secure session on signout:", e);
    }
    set({
      user: null,
      session: null,
      isAppLocked: false,
      showBiometricEnrollPrompt: false,
    });
  },
}));
