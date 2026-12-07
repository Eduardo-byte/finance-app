import React, { useState } from "react";
import { View, StyleSheet, Alert, Image } from "react-native";
import { useAuthStore } from "../../store/useAuthStore";
import { Input } from "../../components/ui/Input";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { AuthStackParamList } from "../../types/navigation";
import AppLogger from "../../utils/logger";
import { useAppTheme } from "../../theme";
import { Sun, Moon } from "lucide-react-native";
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

  const { colors, spacing, isDarkMode } = useAppTheme();
  const { toggleTheme: globalToggleTheme } = useThemeStore();
  const setSession = useAuthStore((state) => state.setSession);
  const appName = getAppName();
  const remoteBrandIconUrl = getRemoteBrandIconUrl();
  const brandIconSource = remoteBrandIconUrl
    ? { uri: remoteBrandIconUrl }
    : LOCAL_BRAND_ICON;

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill in all fields");
      return;
    }

    setIsLoading(true);
    AppLogger.auth(`Attempting login for: ${email}`);

    try {
      const response = await fetch(
        `${process.env.EXPO_PUBLIC_BACKEND_URL}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email, password }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Login failed");
      }

      AppLogger.auth("Login successful");
      // Save the session data in our secure Zustand store
      await setSession(result.session);
    } catch (error: any) {
      AppLogger.error(`Login failed: ${error.message}`);
      Alert.alert("Error", error.message);
    } finally {
      setIsLoading(false);
    }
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
          <AppText variant="sectionTitle" weight="bold" style={{ marginLeft: spacing.sm }}>
            {appName}
          </AppText>
        </View>

        {/* Top welcome row */}
        <View style={[styles.headerRow, { marginBottom: spacing.xl }]}>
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
          style={{ marginTop: spacing.lg }}
        />

        <AppButton
          title="Don't have an account? Sign Up"
          onPress={() => navigation.navigate("Signup")}
          variant="outline"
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
});
