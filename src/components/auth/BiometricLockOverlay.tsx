import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, StyleSheet, Image } from "react-native";
import { Fingerprint, Lock, ScanFace, ShieldCheck } from "lucide-react-native";
import { useAuthStore } from "../../store/useAuthStore";
import { useAppTheme } from "../../theme";
import { getAppName, getRemoteBrandIconUrl } from "../../utils/appBranding";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";

const LOCAL_BRAND_ICON = require("../../../assets/icon.png");

export const BiometricLockOverlay = () => {
  const { colors, spacing, radius } = useAppTheme();
  const session = useAuthStore((state) => state.session);
  const isAppLocked = useAuthStore((state) => state.isAppLocked);
  const label = useAuthStore((state) => state.biometricLabel);
  const iconKind = useAuthStore((state) => state.biometricIconKind);
  const unlockAppWithBiometrics = useAuthStore(
    (state) => state.unlockAppWithBiometrics,
  );
  const signOut = useAuthStore((state) => state.signOut);

  const [isVerifying, setIsVerifying] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const hasAutoPromptedRef = useRef(false);

  const visible = Boolean(session && isAppLocked);

  const triggerUnlock = useCallback(async () => {
    setIsVerifying(true);
    setFeedback(null);
    const result = await unlockAppWithBiometrics();
    setIsVerifying(false);
    if (!result.success && result.message) {
      setFeedback(result.message);
    }
  }, [unlockAppWithBiometrics]);

  useEffect(() => {
    if (!visible) {
      hasAutoPromptedRef.current = false;
      setFeedback(null);
      return;
    }
    if (!hasAutoPromptedRef.current) {
      hasAutoPromptedRef.current = true;
      void triggerUnlock();
    }
  }, [visible, triggerUnlock]);

  if (!visible) return null;

  const appName = getAppName();
  const remoteUrl = getRemoteBrandIconUrl();
  const iconSource = remoteUrl ? { uri: remoteUrl } : LOCAL_BRAND_ICON;

  return (
    <View
      style={[
        styles.overlay,
        { backgroundColor: colors.background, padding: spacing.lg },
      ]}
      accessibilityViewIsModal={true}
    >
      <View style={styles.content}>
        <Image
          source={iconSource}
          style={[styles.brandIcon, { borderColor: colors.border }]}
          accessibilityLabel={`${appName} logo`}
        />

        <View
          style={[
            styles.lockBadge,
            {
              backgroundColor: `${colors.primary}14`,
              borderRadius: radius.full,
            },
          ]}
        >
          <Lock size={14} color={colors.primary} />
          <AppText
            variant="label"
            weight="bold"
            color="primary"
            style={{ marginLeft: 6 }}
          >
            App Locked
          </AppText>
        </View>

        <AppText variant="screenTitle" weight="bold" align="center">
          Unlock {appName}
        </AppText>
        <AppText
          variant="body"
          color="textSecondary"
          align="center"
          style={{ marginTop: spacing.xs }}
        >
          Verify with {label.toLowerCase()} or your device PIN to view your
          finances.
        </AppText>

        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.full,
              marginVertical: spacing.lg,
            },
          ]}
        >
          {iconKind === "face" ? (
            <ScanFace size={34} color={colors.primary} />
          ) : iconKind === "shield" ? (
            <ShieldCheck size={34} color={colors.primary} />
          ) : (
            <Fingerprint size={34} color={colors.primary} />
          )}
        </View>

        {feedback ? (
          <AppText
            variant="caption"
            color="danger"
            align="center"
            style={{ marginBottom: spacing.md }}
          >
            {feedback}
          </AppText>
        ) : null}

        <View style={styles.buttonStack}>
          <AppButton
            title={`Unlock with ${label}`}
            onPress={triggerUnlock}
            isLoading={isVerifying}
            variant="primary"
          />
          <AppButton
            title="Sign In With Password Instead"
            onPress={() => {
              void signOut();
            }}
            disabled={isVerifying}
            variant="outline"
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 1000,
    justifyContent: "center",
    alignItems: "center",
  },
  content: {
    width: "100%",
    maxWidth: 360,
    alignItems: "center",
  },
  brandIcon: {
    width: 60,
    height: 60,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 14,
  },
  lockBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 5,
    marginBottom: 10,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonStack: {
    width: "100%",
    gap: 10,
  },
});
