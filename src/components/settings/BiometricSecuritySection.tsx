import React, { useEffect, useState } from "react";
import { View, StyleSheet, Switch, Alert } from "react-native";
import {
  CheckCircle2,
  Fingerprint,
  Info,
  Lock,
  ScanFace,
  ShieldCheck,
} from "lucide-react-native";
import { useAuthStore } from "../../store/useAuthStore";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";

export const BiometricSecuritySection = () => {
  const { colors, spacing, radius } = useAppTheme();

  const biometricSignInEnabled = useAuthStore(
    (state) => state.biometricSignInEnabled,
  );
  const appLockEnabled = useAuthStore((state) => state.appLockEnabled);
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
  const enableBiometricSignIn = useAuthStore(
    (state) => state.enableBiometricSignIn,
  );
  const disableBiometricSignIn = useAuthStore(
    (state) => state.disableBiometricSignIn,
  );
  const setAppLockEnabled = useAuthStore((state) => state.setAppLockEnabled);
  const forgetDeviceBiometrics = useAuthStore(
    (state) => state.forgetDeviceBiometrics,
  );

  const [isBusy, setIsBusy] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "warning" | "danger";
    message: string;
  } | null>(null);

  useEffect(() => {
    void refreshBiometricState();
  }, [refreshBiometricState]);

  const canUseBiometrics = biometricHasHardware && biometricIsEnrolled;

  const handleToggleBiometricSignIn = async (nextValue: boolean) => {
    if (isBusy) return;
    setIsBusy(true);
    setFeedback(null);

    try {
      if (nextValue) {
        const result = await enableBiometricSignIn();
        if (result.success) {
          setFeedback({
            tone: "success",
            message: `${biometricLabel} sign-in is now enabled on this device.`,
          });
        } else {
          setFeedback({
            tone: "warning",
            message:
              result.message ||
              `We couldn't turn on ${biometricLabel.toLowerCase()} sign-in right now.`,
          });
        }
      } else {
        await disableBiometricSignIn();
        setFeedback({
          tone: "success",
          message: `${biometricLabel} sign-in has been turned off on this device.`,
        });
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleToggleAppLock = async (nextValue: boolean) => {
    if (isBusy) return;
    setIsBusy(true);
    setFeedback(null);

    try {
      const result = await setAppLockEnabled(nextValue);
      if (result.success) {
        setFeedback({
          tone: "success",
          message: nextValue
            ? "Cadence will ask to unlock when reopened or resumed."
            : "App lock on launch and resume has been turned off.",
        });
      } else {
        setFeedback({
          tone: "warning",
          message:
            result.message ||
            "We couldn't update your app lock preference right now.",
        });
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleForgetDevice = () => {
    Alert.alert(
      "Forget this device?",
      "This removes your saved biometric sign-in token and turns off app lock on this device. Your cloud account stays safe, and you will use your email and password next time you sign in.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Forget This Device",
          style: "destructive",
          onPress: async () => {
            setIsBusy(true);
            await forgetDeviceBiometrics();
            setIsBusy(false);
            setFeedback({
              tone: "success",
              message: "Saved biometric sign-in has been cleared from this device.",
            });
          },
        },
      ],
    );
  };

  const renderBiometricIcon = () => {
    if (biometricIconKind === "face") {
      return <ScanFace size={17} color={colors.primary} />;
    }
    if (biometricIconKind === "shield") {
      return <ShieldCheck size={17} color={colors.primary} />;
    }
    return <Fingerprint size={17} color={colors.primary} />;
  };

  const hardwareNote = canUseBiometrics
    ? `${biometricLabel} ready on this device`
    : biometricHasHardware
      ? `${biometricLabel} is not enrolled yet — add a fingerprint, face unlock, or screen lock in phone Settings`
      : "No biometric sensor detected on this device";

  return (
    <View
      style={[
        styles.section,
        {
          borderBottomColor: colors.border,
          paddingBottom: spacing.md,
          marginBottom: spacing.md,
        },
      ]}
    >
      {/* Hardware Capability Status Pill */}
      <View
        style={[
          styles.statusBox,
          {
            backgroundColor: canUseBiometrics
              ? `${colors.success}12`
              : colors.surfaceMuted,
            borderColor: canUseBiometrics
              ? `${colors.success}40`
              : colors.border,
            borderRadius: radius.sm,
          },
        ]}
      >
        {canUseBiometrics ? (
          <CheckCircle2 size={16} color={colors.success} />
        ) : (
          <Info size={16} color={colors.textSecondary} />
        )}
        <AppText
          variant="label"
          color={canUseBiometrics ? "success" : "textSecondary"}
          weight="semibold"
          style={{ flex: 1, marginLeft: 8 }}
        >
          {hardwareNote}
        </AppText>
      </View>

      {/* Biometric Sign-In Toggle */}
      <View style={[styles.toggleRow, { marginTop: spacing.sm + 4 }]}>
        <View style={{ flex: 1, paddingRight: spacing.md }}>
          <View style={styles.labelRow}>
            {renderBiometricIcon()}
            <AppText
              variant="body"
              weight="semibold"
              style={{ marginLeft: 8 }}
            >
              Biometric Sign-In
            </AppText>
          </View>
          <AppText variant="caption" color="textSecondary" style={{ marginTop: 3 }}>
            Use {biometricLabel.toLowerCase()} or device PIN to sign in with one
            tap. Zero passwords are stored on device.
          </AppText>
          {hasBiometricVault && savedBiometricEmail ? (
            <AppText
              variant="label"
              color="primary"
              weight="semibold"
              style={{ marginTop: 4 }}
            >
              Active for {savedBiometricEmail}
            </AppText>
          ) : null}
        </View>
        <Switch
          value={biometricSignInEnabled}
          onValueChange={handleToggleBiometricSignIn}
          disabled={isBusy}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor="#ffffff"
          accessibilityLabel="Toggle Biometric Sign-In"
        />
      </View>

      {/* App Lock on Launch & Resume Toggle */}
      <View
        style={[
          styles.toggleRow,
          {
            marginTop: spacing.sm + 4,
            opacity: biometricSignInEnabled ? 1 : 0.65,
          },
        ]}
      >
        <View style={{ flex: 1, paddingRight: spacing.md }}>
          <View style={styles.labelRow}>
            <Lock size={16} color={colors.primary} />
            <AppText
              variant="body"
              weight="semibold"
              style={{ marginLeft: 8 }}
            >
              Lock App on Launch & Resume
            </AppText>
          </View>
          <AppText variant="caption" color="textSecondary" style={{ marginTop: 3 }}>
            Require {biometricLabel.toLowerCase()} or PIN when opening Cadence or
            returning from the background.
          </AppText>
        </View>
        <Switch
          value={appLockEnabled}
          onValueChange={handleToggleAppLock}
          disabled={isBusy}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor="#ffffff"
          accessibilityLabel="Toggle Lock App on Launch and Resume"
        />
      </View>

      {feedback ? (
        <View
          style={[
            styles.feedbackBox,
            {
              backgroundColor: `${colors[feedback.tone]}14`,
              borderColor: `${colors[feedback.tone]}45`,
              borderRadius: radius.sm,
              marginTop: spacing.sm + 2,
            },
          ]}
        >
          <AppText variant="label" color={feedback.tone} weight="semibold">
            {feedback.message}
          </AppText>
        </View>
      ) : null}

      <AppButton
        title="Forget This Device"
        onPress={handleForgetDevice}
        disabled={isBusy}
        variant="outline"
        style={{ marginTop: spacing.md }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  statusBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderWidth: 1,
    marginTop: 10,
  },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  feedbackBox: {
    padding: 10,
    borderWidth: 1,
  },
});
