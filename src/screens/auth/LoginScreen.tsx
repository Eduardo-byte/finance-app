import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  Alert,
  Image,
  TouchableOpacity,
} from "react-native";
import { useAuthStore } from "../../store/useAuthStore";
import { Input } from "../../components/ui/Input";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../../types/navigation";
import AppLogger from "../../utils/logger";
import { useAppTheme } from "../../theme";
import {
  Sun,
  Moon,
  Fingerprint,
  ScanFace,
  ShieldCheck,
} from "lucide-react-native";
import { useThemeStore } from "../../store/useThemeStore";
import {
  DEFAULT_APP_TAGLINE,
  getAppName,
  getRemoteBrandIconUrl,
} from "../../utils/appBranding";

// UI Components
import { AppScreen } from "../../components/ui/AppScreen";
import { AppText } from "../../components/ui/AppText";
import { AppButton } from "../../components/ui/AppButton";
import { AppIconButton } from "../../components/ui/AppIconButton";

const LOCAL_BRAND_ICON = require("../../../assets/icon.png");

type Props = NativeStackScreenProps<AuthStackParamList, "Login">;

export const LoginScreen = ({ navigation }: Props) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isBiometricLoading, setIsBiometricLoading] = useState(false);
  const [biometricNotice, setBiometricNotice] = useState<string | null>(null);

  const { colors, spacing, radius, isDarkMode } = useAppTheme();
  const { toggleTheme: globalToggleTheme } = useThemeStore();
  const setSession = useAuthStore((state) => state.setSession);
  const biometricSignInEnabled = useAuthStore(
    (state) => state.biometricSignInEnabled,
  );
  const biometricHasHardware = useAuthStore(
    (state) => state.biometricHasHardware,
  );
  const biometricIsEnrolled = useAuthStore(
    (state) => state.biometricIsEnrolled,
  );
  const biometricLabel = useAuthStore((state) => state.biometricLabel);
  const biometricIconKind = useAuthStore((state) => state.biometricIconKind);
  const hasBiometricVault = useAuthStore((state) => state.hasBiometricVault);
  const savedBiometricEmail = useAuthStore((state) => state.savedBiometricEmail);
  const refreshBiometricState = useAuthStore(
    (state) => state.refreshBiometricState,
  );
  const signInWithBiometrics = useAuthStore(
    (state) => state.signInWithBiometrics,
  );
  const forgetDeviceBiometrics = useAuthStore(
    (state) => state.forgetDeviceBiometrics,
  );

  const appName = getAppName();
  const remoteBrandIconUrl = getRemoteBrandIconUrl();
  const brandIconSource = remoteBrandIconUrl
    ? { uri: remoteBrandIconUrl }
    : LOCAL_BRAND_ICON;

  useEffect(() => {
    void refreshBiometricState();
  }, [refreshBiometricState]);

  const showBiometricSignIn =
    biometricSignInEnabled &&
    hasBiometricVault &&
    biometricHasHardware &&
    biometricIsEnrolled;

  const handleBiometricLogin = async () => {
    setIsBiometricLoading(true);
    setBiometricNotice(null);
    try {
      const result = await signInWithBiometrics();
      if (result.status !== "success" && result.message) {
        setBiometricNotice(result.message);
      }
    } finally {
      setIsBiometricLoading(false);
    }
  };

  const handleForgetThisDevice = () => {
    Alert.alert(
      "Forget this device?",
      "Remove your saved biometric sign-in from this device so you can sign in with a different email and password.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Forget Device",
          style: "destructive",
          onPress: async () => {
            await forgetDeviceBiometrics();
            setBiometricNotice(null);
          },
        },
      ],
    );
  };

  const handleLogin = async () => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      Alert.alert("Missing details", "Please enter both your email and password.");
      return;
    }

    setIsLoading(true);
    setBiometricNotice(null);
    AppLogger.auth(`Attempting login for: ${cleanEmail}`);

    try {
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_BACKEND_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: cleanEmail, password }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Login failed");
      }

      AppLogger.auth("Login successful");
      await setSession(result.session, { fromPasswordLogin: true });
    } catch (error: any) {
      AppLogger.error(`Login failed: ${error.message}`);
      Alert.alert("Sign in failed", error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const renderBiometricIcon = () => {
    if (biometricIconKind === "face") {
      return <ScanFace size={20} color="#FFFFFF" />;
    }
    if (biometricIconKind === "shield") {
      return <ShieldCheck size={20} color="#FFFFFF" />;
    }
    return <Fingerprint size={20} color="#FFFFFF" />;
  };

  return (
    <AppScreen
      withSafeArea={true}
      avoidKeyboard={true}
      scrollable={true}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={[styles.inner, { padding: spacing.lg }]}>
        {/* Brand badge row */}
        <View style={[styles.brandRow, { marginBottom: spacing.lg }]}>
          <Image
            source={brandIconSource}
            style={[styles.brandIcon, { borderColor: colors.border }]}
            accessibilityLabel={`${appName} logo`}
          />
          <AppText
            variant="sectionTitle"
            weight="bold"
            style={{ marginLeft: spacing.sm }}
          >
            {appName}
          </AppText>
        </View>

        {/* Top welcome row */}
        <View style={[styles.headerRow, { marginBottom: spacing.lg }]}>
          <View style={{ flex: 1 }}>
            <AppText
              variant="screenTitle"
              weight="bold"
              style={{ marginBottom: spacing.xs }}
            >
              Welcome Back
            </AppText>
            <AppText variant="body" color="textSecondary">
              {DEFAULT_APP_TAGLINE}
            </AppText>
          </View>
          <AppIconButton
            icon={
              isDarkMode ? (
                <Sun color={colors.primary} size={20} />
              ) : (
                <Moon color={colors.primary} size={20} />
              )
            }
            onPress={globalToggleTheme}
          />
        </View>

        {/* 1-Tap Biometric Quick Sign-In Card */}
        {showBiometricSignIn ? (
          <View
            style={[
              styles.biometricCard,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                borderRadius: radius.lg,
                marginBottom: spacing.lg,
              },
            ]}
          >
            <TouchableOpacity
              onPress={handleBiometricLogin}
              disabled={isBiometricLoading || isLoading}
              style={[
                styles.biometricButton,
                {
                  backgroundColor: colors.primary,
                  borderRadius: radius.md,
                  opacity: isBiometricLoading || isLoading ? 0.65 : 1,
                },
              ]}
              activeOpacity={0.8}
              accessibilityLabel={`Sign in with ${biometricLabel}`}
            >
              {renderBiometricIcon()}
              <AppText
                variant="cardTitle"
                weight="semibold"
                color="white"
                style={{ marginLeft: 10 }}
              >
                {isBiometricLoading
                  ? "Verifying..."
                  : `Sign in with ${biometricLabel}`}
              </AppText>
            </TouchableOpacity>

            <View style={styles.biometricMetaRow}>
              <AppText variant="label" color="textSecondary" numberOfLines={1} style={{ flex: 1 }}>
                {savedBiometricEmail
                  ? `Saved for ${savedBiometricEmail}`
                  : "Encrypted session saved on this device"}
              </AppText>
              <TouchableOpacity
                onPress={handleForgetThisDevice}
                style={styles.forgetLink}
                activeOpacity={0.75}
              >
                <AppText variant="label" weight="semibold" color="primary">
                  Forget device
                </AppText>
              </TouchableOpacity>
            </View>
          </View>
        ) : null}

        {biometricNotice ? (
          <View
            style={[
              styles.noticeBox,
              {
                backgroundColor: `${colors.warning}14`,
                borderColor: `${colors.warning}45`,
                borderRadius: radius.md,
                marginBottom: spacing.md,
              },
            ]}
          >
            <AppText variant="caption" color="textPrimary">
              {biometricNotice}
            </AppText>
          </View>
        ) : null}

        {/* Form fields */}
        <Input
          label="Email"
          placeholder="email@example.com"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
        />

        <Input
          label="Password"
          placeholder="••••••••"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <AppButton
          title="Sign In"
          onPress={handleLogin}
          isLoading={isLoading}
          disabled={isBiometricLoading}
          style={{ marginTop: spacing.lg }}
        />

        <AppButton
          title="Don't have an account? Sign Up"
          onPress={() => navigation.navigate("Signup")}
          variant="outline"
          disabled={isLoading || isBiometricLoading}
          style={{ marginTop: spacing.md }}
        />
      </View>
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
  },
  inner: {
    width: "100%",
    maxWidth: 400,
    alignSelf: "center",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  brandIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  biometricCard: {
    padding: 12,
    borderWidth: 1,
  },
  biometricButton: {
    minHeight: 50,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 14,
  },
  biometricMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    gap: 8,
  },
  forgetLink: {
    paddingVertical: 4,
    paddingHorizontal: 4,
  },
  noticeBox: {
    padding: 10,
    borderWidth: 1,
  },
});
