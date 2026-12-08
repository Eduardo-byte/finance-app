import * as fs from "fs";
import * as path from "path";
import * as LocalAuthentication from "expo-local-authentication";
import * as SecureStore from "expo-secure-store";
import {
  BACKGROUND_LOCK_GRACE_MS,
  BIOMETRIC_PREFS_KEY,
  BIOMETRIC_VAULT_KEY,
  formatBiometricLabel,
  mapBiometricAuthError,
  shouldTriggerBackgroundLock,
  syncRotatedBiometricRefreshToken,
  unlockAndExchangeBiometricSession,
} from "../services/auth/biometricAuth";
import { useAuthStore } from "../store/useAuthStore";

const mockStore = new Map<string, string>();

jest.mock("expo-secure-store", () => ({
  getItemAsync: jest.fn(async (key: string) => mockStore.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockStore.set(key, value);
  }),
  deleteItemAsync: jest.fn(async (key: string) => {
    mockStore.delete(key);
  }),
}));

jest.mock("expo-local-authentication", () => ({
  AuthenticationType: {
    FINGERPRINT: 1,
    FACIAL_RECOGNITION: 2,
    IRIS: 3,
  },
  hasHardwareAsync: jest.fn(async () => true),
  isEnrolledAsync: jest.fn(async () => true),
  supportedAuthenticationTypesAsync: jest.fn(async () => [1]),
  authenticateAsync: jest.fn(async () => ({ success: true })),
}));

describe("Phase 11, Milestone 11.7 — Biometric Sign-In & App Unlock", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    mockStore.clear();
    jest.clearAllMocks();
    (LocalAuthentication.hasHardwareAsync as jest.Mock).mockResolvedValue(true);
    (LocalAuthentication.isEnrolledAsync as jest.Mock).mockResolvedValue(true);
    (
      LocalAuthentication.supportedAuthenticationTypesAsync as jest.Mock
    ).mockResolvedValue([LocalAuthentication.AuthenticationType.FINGERPRINT]);
    (LocalAuthentication.authenticateAsync as jest.Mock).mockResolvedValue({
      success: true,
    });
    useAuthStore.setState({
      user: null,
      session: null,
      isLoading: false,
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
    });
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("formats platform-appropriate biometric labels and background grace window accurately", () => {
    const { FINGERPRINT, FACIAL_RECOGNITION } =
      LocalAuthentication.AuthenticationType;

    expect(formatBiometricLabel([FINGERPRINT], "android")).toEqual({
      label: "Fingerprint",
      iconKind: "fingerprint",
    });
    expect(formatBiometricLabel([FACIAL_RECOGNITION], "android")).toEqual({
      label: "Face Unlock",
      iconKind: "face",
    });
    expect(
      formatBiometricLabel([FINGERPRINT, FACIAL_RECOGNITION], "android"),
    ).toEqual({
      label: "Fingerprint or Face",
      iconKind: "fingerprint",
    });
    expect(formatBiometricLabel([FACIAL_RECOGNITION], "ios")).toEqual({
      label: "Face ID",
      iconKind: "face",
    });
    expect(formatBiometricLabel([FINGERPRINT], "ios")).toEqual({
      label: "Touch ID",
      iconKind: "fingerprint",
    });

    // Brief system picker (< 3s) never locks app; >= 3s locks when appLockEnabled
    expect(
      shouldTriggerBackgroundLock(1000, 1000 + BACKGROUND_LOCK_GRACE_MS - 1, true),
    ).toBe(false);
    expect(
      shouldTriggerBackgroundLock(1000, 1000 + BACKGROUND_LOCK_GRACE_MS, true),
    ).toBe(true);
    expect(
      shouldTriggerBackgroundLock(1000, 1000 + BACKGROUND_LOCK_GRACE_MS, false),
    ).toBe(false);

    expect(mapBiometricAuthError("user_cancel", "Fingerprint").cancelled).toBe(
      true,
    );
    expect(mapBiometricAuthError("not_enrolled", "Fingerprint").message).toContain(
      "phone settings",
    );
  });

  it("enforces strict verification gate: cancelled biometrics NEVER read vault or call /auth/refresh", async () => {
    mockStore.set(
      BIOMETRIC_VAULT_KEY,
      JSON.stringify({
        refreshToken: "secret-refresh-token",
        userId: "user-1",
        email: "edu@example.com",
        enabledAt: "2026-12-08T00:00:00Z",
      }),
    );
    (LocalAuthentication.authenticateAsync as jest.Mock).mockResolvedValueOnce({
      success: false,
      error: "user_cancel",
    });

    const mockFetch = jest.fn();
    global.fetch = mockFetch as unknown as typeof fetch;

    const result = await unlockAndExchangeBiometricSession(
      "Sign in to Cadence",
      "http://127.0.0.1:3979",
    );

    expect(result.status).toBe("cancelled");
    expect(SecureStore.getItemAsync).not.toHaveBeenCalledWith(
      BIOMETRIC_VAULT_KEY,
    );
    expect(mockFetch).not.toHaveBeenCalled();
  });

  it("exchanges encrypted refresh token on biometric success, rotates vault token, and handles 401 expiry", async () => {
    mockStore.set(
      BIOMETRIC_VAULT_KEY,
      JSON.stringify({
        refreshToken: "old-refresh-token",
        userId: "user-1",
        email: "edu@example.com",
        enabledAt: "2026-12-08T00:00:00Z",
      }),
    );

    const mockFetch = jest.fn().mockResolvedValueOnce({
      ok: true,
      status: 201,
      json: async () => ({
        session: {
          access_token: "new-access-jwt",
          refresh_token: "rotated-refresh-token",
          user: { id: "user-1", email: "edu@example.com" },
        },
      }),
    });
    global.fetch = mockFetch as unknown as typeof fetch;

    const okResult = await unlockAndExchangeBiometricSession(
      "Sign in to Cadence",
      "http://127.0.0.1:3979",
    );
    expect(okResult.status).toBe("success");
    expect(okResult.session?.access_token).toBe("new-access-jwt");
    expect(mockFetch).toHaveBeenCalledWith(
      "http://127.0.0.1:3979/auth/refresh",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ refresh_token: "old-refresh-token" }),
      }),
    );

    const updatedVault = JSON.parse(mockStore.get(BIOMETRIC_VAULT_KEY) || "{}");
    expect(updatedVault.refreshToken).toBe("rotated-refresh-token");
    expect(updatedVault.password).toBeUndefined();

    // Expired refresh token (401) clears stale vault cleanly
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({ message: "Invalid Refresh Token" }),
    });
    const expiredResult = await unlockAndExchangeBiometricSession(
      "Sign in to Cadence",
      "http://127.0.0.1:3979",
    );
    expect(expiredResult.status).toBe("session_expired");
    expect(mockStore.has(BIOMETRIC_VAULT_KEY)).toBe(false);
  });

  it("wipes prior user vault on cross-user sign-in and preserves vault on normal signOut until Forget Device", async () => {
    const eduSession = {
      access_token: "edu-jwt",
      refresh_token: "edu-refresh-1",
      user: { id: "edu-id", email: "edu@example.com" },
    };

    // First password login triggers opt-in prompt
    await useAuthStore
      .getState()
      .setSession(eduSession, { fromPasswordLogin: true });
    expect(useAuthStore.getState().showBiometricEnrollPrompt).toBe(true);

    // Enable biometric sign-in + app lock
    const enabled = await useAuthStore
      .getState()
      .enableBiometricSignIn({ alsoEnableAppLock: true });
    expect(enabled.success).toBe(true);
    expect(useAuthStore.getState().biometricSignInEnabled).toBe(true);
    expect(useAuthStore.getState().appLockEnabled).toBe(true);
    expect(useAuthStore.getState().showBiometricEnrollPrompt).toBe(false);

    // Cold launch restores session in locked state when appLockEnabled is true
    await useAuthStore.getState().loadPersistedSession();
    expect(useAuthStore.getState().isAppLocked).toBe(true);

    const unlocked = await useAuthStore.getState().unlockAppWithBiometrics();
    expect(unlocked.success).toBe(true);
    expect(useAuthStore.getState().isAppLocked).toBe(false);

    // Normal signOut clears active session but keeps biometric vault for 1-tap LoginScreen return
    await useAuthStore.getState().signOut();
    expect(useAuthStore.getState().session).toBeNull();
    expect(mockStore.has("user_session")).toBe(false);
    expect(mockStore.has(BIOMETRIC_VAULT_KEY)).toBe(true);

    // Different user signs in -> previous user's vault is immediately wiped
    await syncRotatedBiometricRefreshToken({
      refreshToken: "monica-refresh",
      userId: "monica-id",
      email: "monica@example.com",
    });
    expect(mockStore.has(BIOMETRIC_VAULT_KEY)).toBe(false);
    expect(mockStore.has(BIOMETRIC_PREFS_KEY)).toBe(false);

    // Forget this device clears everything
    await useAuthStore.getState().setSession(eduSession);
    await useAuthStore.getState().enableBiometricSignIn();
    await useAuthStore.getState().forgetDeviceBiometrics();
    expect(useAuthStore.getState().biometricSignInEnabled).toBe(false);
    expect(useAuthStore.getState().hasBiometricVault).toBe(false);
    expect(mockStore.has(BIOMETRIC_VAULT_KEY)).toBe(false);
    expect(mockStore.has(BIOMETRIC_PREFS_KEY)).toBe(false);
  });

  it("enforces <500 lines, zero emojis, zero supabase.from(), and expo-local-authentication config", () => {
    const rootDir = path.resolve(__dirname, "..", "..");
    const checkedTsx = [
      path.join(rootDir, "App.tsx"),
      path.join(rootDir, "src", "screens", "auth", "LoginScreen.tsx"),
      path.join(
        rootDir,
        "src",
        "components",
        "auth",
        "BiometricEnrollPromptModal.tsx",
      ),
      path.join(
        rootDir,
        "src",
        "components",
        "auth",
        "BiometricLockOverlay.tsx",
      ),
      path.join(
        rootDir,
        "src",
        "components",
        "settings",
        "BiometricSecuritySection.tsx",
      ),
      path.join(
        rootDir,
        "src",
        "components",
        "settings",
        "SecuritySettingsCard.tsx",
      ),
      path.join(rootDir, "src", "screens", "settings", "SettingsScreen.tsx"),
    ];

    const emojiRe = /\p{Extended_Pictographic}/u;
    for (const file of checkedTsx) {
      const source = fs.readFileSync(file, "utf8");
      const lines = source.split(/\r?\n/).length;
      expect(lines).toBeLessThan(500);
      expect(emojiRe.test(source)).toBe(false);
      expect(source).not.toContain("supabase.from(");
    }

    const appJson = JSON.parse(
      fs.readFileSync(path.join(rootDir, "app.json"), "utf8"),
    );
    expect(appJson.expo.ios.infoPlist.NSFaceIDUsageDescription).toBeTruthy();
    expect(JSON.stringify(appJson.expo.plugins)).toContain(
      "expo-local-authentication",
    );
  });
});
