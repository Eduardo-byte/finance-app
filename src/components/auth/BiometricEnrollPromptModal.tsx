import React, { useState } from "react";
import { Modal, View, StyleSheet } from "react-native";
import { Fingerprint, ScanFace, ShieldCheck } from "lucide-react-native";
import { useAuthStore } from "../../store/useAuthStore";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";

export const BiometricEnrollPromptModal = () => {
  const { colors, spacing, radius } = useAppTheme();
  const visible = useAuthStore((state) => state.showBiometricEnrollPrompt);
  const label = useAuthStore((state) => state.biometricLabel);
  const iconKind = useAuthStore((state) => state.biometricIconKind);
  const enableBiometricSignIn = useAuthStore(
    (state) => state.enableBiometricSignIn,
  );
  const dismissBiometricEnrollPrompt = useAuthStore(
    (state) => state.dismissBiometricEnrollPrompt,
  );

  const [isEnabling, setIsEnabling] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!visible) return null;

  const handleEnable = async () => {
    setIsEnabling(true);
    setFeedback(null);
    const result = await enableBiometricSignIn();
    setIsEnabling(false);
    if (!result.success && result.message) {
      setFeedback(result.message);
    }
  };

  const handleNotNow = async () => {
    setFeedback(null);
    await dismissBiometricEnrollPrompt();
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={handleNotNow}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.dialog,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.xl,
              padding: spacing.lg,
            },
          ]}
        >
          <View
            style={[
              styles.iconCircle,
              {
                backgroundColor: `${colors.primary}15`,
                borderRadius: radius.full,
              },
            ]}
          >
            {iconKind === "face" ? (
              <ScanFace size={30} color={colors.primary} />
            ) : iconKind === "shield" ? (
              <ShieldCheck size={30} color={colors.primary} />
            ) : (
              <Fingerprint size={30} color={colors.primary} />
            )}
          </View>

          <AppText variant="sectionTitle" weight="bold" align="center">
            Enable {label} Sign-In?
          </AppText>
          <AppText
            variant="body"
            color="textSecondary"
            align="center"
            style={{ marginTop: spacing.xs + 2 }}
          >
            Sign back in with one tap using {label.toLowerCase()} or your device
            PIN next time you open Cadence.
          </AppText>

          <View
            style={[
              styles.securityNote,
              {
                backgroundColor: colors.surfaceMuted,
                borderRadius: radius.md,
                marginTop: spacing.md,
              },
            ]}
          >
            <ShieldCheck size={16} color={colors.success} />
            <AppText
              variant="label"
              color="textSecondary"
              style={{ flex: 1, marginLeft: 8 }}
            >
              Cadence never saves your password. Only an encrypted session token
              is stored in hardware-backed device storage.
            </AppText>
          </View>

          {feedback ? (
            <AppText
              variant="caption"
              color="danger"
              align="center"
              style={{ marginTop: spacing.sm }}
            >
              {feedback}
            </AppText>
          ) : null}

          <View style={{ gap: 8, marginTop: spacing.lg }}>
            <AppButton
              title={`Enable ${label}`}
              onPress={handleEnable}
              isLoading={isEnabling}
              variant="primary"
            />
            <AppButton
              title="Not Now"
              onPress={handleNotNow}
              disabled={isEnabling}
              variant="ghost"
            />
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.6)",
    justifyContent: "center",
    paddingHorizontal: 20,
  },
  dialog: {
    borderWidth: 1,
  },
  iconCircle: {
    width: 60,
    height: 60,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  securityNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
  },
});
