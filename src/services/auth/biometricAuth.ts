import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import { Platform } from "react-native";
import AppLogger from "../../utils/logger";

export const BIOMETRIC_VAULT_KEY = "cadence_biometric_vault_v1";
export const BIOMETRIC_PREFS_KEY = "cadence_biometric_prefs_v1";

// Grace period so brief system sheets (e.g. bank statement file picker) never spuriously lock the app
export const BACKGROUND_LOCK_GRACE_MS = 3000;

export type BiometricIconKind = "fingerprint" | "face" | "shield";

export interface BiometricCapability {
  hasHardware: boolean;
  isEnrolled: boolean;
  canUseBiometrics: boolean;
  supportedTypes: LocalAuthentication.AuthenticationType[];
  label: string;
  iconKind: BiometricIconKind;
}

export interface BiometricDevicePrefs {
  biometricSignInEnabled: boolean;
  appLockEnabled: boolean;
  dismissedPromptUserId: string | null;
}

interface BiometricVaultPayload {
  refreshToken: string;
  userId: string;
  email: string;
  enabledAt: string;
}

export interface BiometricVaultSummary {
  hasVault: boolean;
  userId: string | null;
  email: string | null;
  enabledAt: string | null;
}

export interface BiometricAuthPromptResult {
  success: boolean;
  cancelled: boolean;
  errorMessage: string | null;
}

export interface BiometricRestoreResult {
  status:
    | "success"
    | "cancelled"
    | "auth_failed"
    | "missing_vault"
    | "session_expired"
    | "network_error";
  session?: {
    access_token: string;
    refresh_token?: string;
    user: { id: string; email?: string; [key: string]: unknown };
    [key: string]: unknown;
  };
  message?: string;
}

const DEFAULT_PREFS: BiometricDevicePrefs = {
  biometricSignInEnabled: false,
  appLockEnabled: false,
  dismissedPromptUserId: null,
};

export function formatBiometricLabel(
  types: LocalAuthentication.AuthenticationType[],
  platformOs: string = Platform.OS,
): { label: string; iconKind: BiometricIconKind } {
  const hasFace = types.includes(
    LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION,
  );
  const hasFingerprint = types.includes(
    LocalAuthentication.AuthenticationType.FINGERPRINT,
  );

  if (platformOs === "ios") {
    if (hasFace && hasFingerprint) {
      return { label: "Face ID or Touch ID", iconKind: "face" };
    }
    if (hasFace) return { label: "Face ID", iconKind: "face" };
    if (hasFingerprint) return { label: "Touch ID", iconKind: "fingerprint" };
    return { label: "Biometrics", iconKind: "shield" };
  }

  if (hasFace && hasFingerprint) {
    return { label: "Fingerprint or Face", iconKind: "fingerprint" };
  }
  if (hasFace) return { label: "Face Unlock", iconKind: "face" };
  if (hasFingerprint) return { label: "Fingerprint", iconKind: "fingerprint" };
  return { label: "Fingerprint or Face", iconKind: "fingerprint" };
}

let activeExternalPickerCount = 0;
let externalPickerGraceUntilMs = 0;

export async function runWithBackgroundLockSuspended<T>(
  operation: () => Promise<T>,
): Promise<T> {
  activeExternalPickerCount += 1;
  try {
    return await operation();
  } finally {
    activeExternalPickerCount = Math.max(0, activeExternalPickerCount - 1);
    externalPickerGraceUntilMs = Date.now() + 2000;
  }
}

export function shouldTriggerBackgroundLock(
  backgroundedAtMs: number | null,
  nowMs: number,
  appLockEnabled: boolean,
  graceMs: number = BACKGROUND_LOCK_GRACE_MS,
): boolean {
  if (!appLockEnabled || backgroundedAtMs === null) return false;
  if (activeExternalPickerCount > 0 || nowMs < externalPickerGraceUntilMs) {
    return false;
  }
  return nowMs - backgroundedAtMs >= graceMs;
}

export function mapBiometricAuthError(
  errorCode: string | undefined,
  label: string,
): { cancelled: boolean; message: string } {
  switch (errorCode) {
    case "user_cancel":
    case "system_cancel":
    case "app_cancel":
    case "user_fallback":
      return {
        cancelled: true,
        message: "Verification was cancelled. You can try again or use your password.",
      };
    case "lockout":
      return {
        cancelled: false,
        message: `${label} is temporarily locked after too many attempts. Use your device PIN or sign in with your password.`,
      };
    case "not_enrolled":
    case "passcode_not_set":
      return {
        cancelled: false,
        message: `${label} is not set up on this phone yet. Add a fingerprint, face unlock, or screen lock in your phone settings.`,
      };
    case "not_available":
      return {
        cancelled: false,
        message: `${label} is not available on this device. Sign in with your email and password instead.`,
      };
    default:
      return {
        cancelled: false,
        message: `We couldn't verify your ${label.toLowerCase()}. Please try again or sign in with your password.`,
      };
  }
}

export async function getBiometricCapability(): Promise<BiometricCapability> {
  try {
    const [hasHardware, isEnrolled, supportedTypes] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
      LocalAuthentication.supportedAuthenticationTypesAsync(),
    ]);
    const types = Array.isArray(supportedTypes) ? supportedTypes : [];
    const { label, iconKind } = formatBiometricLabel(types);

    return {
      hasHardware: Boolean(hasHardware),
      isEnrolled: Boolean(isEnrolled),
      canUseBiometrics: Boolean(hasHardware && isEnrolled),
      supportedTypes: types,
      label,
      iconKind,
    };
  } catch (err) {
    AppLogger.warn("Biometric hardware check unavailable:", err);
    return {
      hasHardware: false,
      isEnrolled: false,
      canUseBiometrics: false,
      supportedTypes: [],
      label: "Fingerprint or Face",
      iconKind: "fingerprint",
    };
  }
}

export async function readBiometricPrefs(): Promise<BiometricDevicePrefs> {
  try {
    const raw = await SecureStore.getItemAsync(BIOMETRIC_PREFS_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<BiometricDevicePrefs>;
    return {
      biometricSignInEnabled: parsed.biometricSignInEnabled === true,
      appLockEnabled: parsed.appLockEnabled === true,
      dismissedPromptUserId:
        typeof parsed.dismissedPromptUserId === "string"
          ? parsed.dismissedPromptUserId
          : null,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export async function writeBiometricPrefs(
  patch: Partial<BiometricDevicePrefs>,
): Promise<BiometricDevicePrefs> {
  const current = await readBiometricPrefs();
  const next: BiometricDevicePrefs = {
    ...current,
    ...patch,
  };
  await SecureStore.setItemAsync(BIOMETRIC_PREFS_KEY, JSON.stringify(next));
  return next;
}

async function readVaultInternal(): Promise<BiometricVaultPayload | null> {
  try {
    const raw = await SecureStore.getItemAsync(BIOMETRIC_VAULT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BiometricVaultPayload>;
    if (
      typeof parsed.refreshToken !== "string" ||
      !parsed.refreshToken.trim() ||
      typeof parsed.userId !== "string" ||
      !parsed.userId.trim()
    ) {
      return null;
    }
    return {
      refreshToken: parsed.refreshToken,
      userId: parsed.userId,
      email: typeof parsed.email === "string" ? parsed.email : "",
      enabledAt:
        typeof parsed.enabledAt === "string"
          ? parsed.enabledAt
          : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function readBiometricVaultSummary(): Promise<BiometricVaultSummary> {
  const vault = await readVaultInternal();
  if (!vault) {
    return { hasVault: false, userId: null, email: null, enabledAt: null };
  }
  return {
    hasVault: true,
    userId: vault.userId,
    email: vault.email || null,
    enabledAt: vault.enabledAt,
  };
}

export async function saveBiometricVault(payload: {
  refreshToken: string;
  userId: string;
  email?: string | null;
}): Promise<void> {
  const cleanToken = payload.refreshToken.trim();
  if (!cleanToken) {
    throw new Error("Missing refresh token for biometric sign-in.");
  }
  const record: BiometricVaultPayload = {
    refreshToken: cleanToken,
    userId: payload.userId,
    email: (payload.email || "").trim(),
    enabledAt: new Date().toISOString(),
  };
  await SecureStore.setItemAsync(BIOMETRIC_VAULT_KEY, JSON.stringify(record));
}

export async function clearBiometricVault(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(BIOMETRIC_VAULT_KEY);
  } catch (err) {
    AppLogger.error("Failed clearing biometric vault:", err);
  }
}

export async function forgetDeviceBiometricsStorage(): Promise<void> {
  await Promise.all([
    clearBiometricVault(),
    SecureStore.deleteItemAsync(BIOMETRIC_PREFS_KEY).catch((err) => {
      AppLogger.error("Failed clearing biometric prefs:", err);
    }),
  ]);
}

/**
 * Keeps the encrypted biometric vault synchronized with rotated single-use Supabase refresh tokens
 * and clears any previous user's vault if another account signs in on this device.
 */
export async function syncRotatedBiometricRefreshToken(payload: {
  refreshToken?: string | null;
  userId: string;
  email?: string | null;
}): Promise<void> {
  try {
    const existingVault = await readVaultInternal();
    if (!existingVault) return;

    if (existingVault.userId !== payload.userId) {
      // Different account signed in on this device — wipe previous user's vault cleanly
      await forgetDeviceBiometricsStorage();
      return;
    }

    const prefs = await readBiometricPrefs();
    if (!prefs.biometricSignInEnabled) return;

    const nextToken = payload.refreshToken?.trim();
    if (nextToken && nextToken !== existingVault.refreshToken) {
      await saveBiometricVault({
        refreshToken: nextToken,
        userId: payload.userId,
        email: payload.email ?? existingVault.email,
      });
    }
  } catch (err) {
    AppLogger.warn("Biometric vault token rotation sync skipped:", err);
  }
}

export async function authenticateWithBiometrics(
  promptMessage: string,
  labelOverride?: string,
): Promise<BiometricAuthPromptResult> {
  const capability = labelOverride
    ? null
    : await getBiometricCapability();
  const label = labelOverride || capability?.label || "Fingerprint or Face";

  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: "Use password",
      fallbackLabel: "Use device PIN",
      disableDeviceFallback: false,
    });

    if (result.success) {
      return { success: true, cancelled: false, errorMessage: null };
    }

    const mapped = mapBiometricAuthError(result.error, label);
    return {
      success: false,
      cancelled: mapped.cancelled,
      errorMessage: mapped.message,
    };
  } catch (err) {
    AppLogger.error("Biometric verification exception:", err);
    return {
      success: false,
      cancelled: false,
      errorMessage: `We couldn't start ${label.toLowerCase()} verification. Sign in with your email and password instead.`,
    };
  }
}

/**
 * Strictly verifies biometrics BEFORE reading or exchanging the encrypted Supabase refresh token.
 */
export async function unlockAndExchangeBiometricSession(
  promptMessage: string,
  backendUrl: string = process.env.EXPO_PUBLIC_BACKEND_URL || "",
): Promise<BiometricRestoreResult> {
  const capability = await getBiometricCapability();
  if (!capability.canUseBiometrics) {
    return {
      status: "auth_failed",
      message: `${capability.label} is not set up on this device. Sign in with your email and password instead.`,
    };
  }

  // Gate: biometric verification MUST pass before SecureStore vault is ever accessed
  const authResult = await authenticateWithBiometrics(
    promptMessage,
    capability.label,
  );
  if (!authResult.success) {
    return {
      status: authResult.cancelled ? "cancelled" : "auth_failed",
      message: authResult.errorMessage || undefined,
    };
  }

  const vault = await readVaultInternal();
  if (!vault) {
    return {
      status: "missing_vault",
      message:
        "No saved biometric sign-in was found on this device. Sign in with your email and password first.",
    };
  }

  try {
    const response = await fetch(`${backendUrl}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh_token: vault.refreshToken }),
    });

    const data = await response.json().catch(() => null);

    if (response.status === 401 || response.status === 400) {
      await clearBiometricVault();
      await writeBiometricPrefs({
        biometricSignInEnabled: false,
        appLockEnabled: false,
      });
      return {
        status: "session_expired",
        message:
          "Your saved biometric session has expired. Sign in with your email and password once to re-enable it.",
      };
    }

    if (!response.ok || !data?.session?.access_token) {
      return {
        status: "network_error",
        message:
          data?.message ||
          "We couldn't reach Cadence right now. Check your connection or sign in with your password.",
      };
    }

    const rotatedToken =
      typeof data.session.refresh_token === "string" &&
      data.session.refresh_token.trim().length > 0
        ? data.session.refresh_token.trim()
        : vault.refreshToken;

    await saveBiometricVault({
      refreshToken: rotatedToken,
      userId: data.session.user?.id || vault.userId,
      email: data.session.user?.email || vault.email,
    });

    return {
      status: "success",
      session: data.session,
    };
  } catch (err) {
    AppLogger.error("Biometric session refresh failed:", err);
    return {
      status: "network_error",
      message:
        "We couldn't connect to sign you in right now. Please try again or use your email and password.",
    };
  }
}
