import React, { useRef, useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { Shield } from "lucide-react-native";
import { AuthService } from "../../services/auth/auth";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";
import { BiometricSecuritySection } from "./BiometricSecuritySection";
import AppLogger from "../../utils/logger";

export const SecuritySettingsCard = () => {
  const { colors, spacing } = useAppTheme();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isUpdatingRef = useRef(false);

  const handleUpdatePassword = async () => {
    if (isUpdatingRef.current) return;

    if (newPassword.length < 6) {
      setErrorMessage("Your new password must be at least 6 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("Your passwords do not match.");
      return;
    }

    isUpdatingRef.current = true;
    setIsUpdating(true);
    setErrorMessage(null);
    AppLogger.auth("Attempting password update");

    try {
      await AuthService.updatePassword(newPassword);
      AppLogger.auth("Password updated successfully");
      setNewPassword("");
      setConfirmPassword("");
      Alert.alert(
        "Password updated",
        "Your account password has been changed.",
      );
    } catch (error) {
      const message =
        error instanceof Error && error.message.trim().length > 0
          ? error.message.trim()
          : "We couldn't update your password right now. Please try again.";
      AppLogger.error("Password update failed:", message);
      setErrorMessage(message);
    } finally {
      isUpdatingRef.current = false;
      setIsUpdating(false);
    }
  };

  return (
    <AppCard variant="default" style={styles.card}>
      <View style={styles.headerRow}>
        <Shield size={18} color={colors.primary} />
        <AppText variant="cardTitle" weight="bold" style={{ marginLeft: 8 }}>
          Security
        </AppText>
      </View>

      <BiometricSecuritySection />

      <AppText variant="body" weight="semibold">
        Change Password
      </AppText>

      <Input
        label="New Password"
        placeholder="At least 6 characters"
        value={newPassword}
        onChangeText={(text) => {
          setNewPassword(text);
          setErrorMessage(null);
        }}
        secureTextEntry
        containerStyle={{ marginTop: spacing.sm }}
      />

      <Input
        label="Confirm New Password"
        placeholder="Re-enter your new password"
        value={confirmPassword}
        onChangeText={(text) => {
          setConfirmPassword(text);
          setErrorMessage(null);
        }}
        secureTextEntry
      />

      {errorMessage ? (
        <AppText
          variant="caption"
          color="danger"
          style={{ marginTop: spacing.xs }}
        >
          {errorMessage}
        </AppText>
      ) : null}

      <AppButton
        title="Update Password"
        onPress={handleUpdatePassword}
        isLoading={isUpdating}
        variant="outline"
        style={{ marginTop: spacing.sm }}
      />
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
});
