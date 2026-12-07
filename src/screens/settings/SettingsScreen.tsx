import React, { useState, useEffect } from "react";
import { View, StyleSheet, Alert, Switch } from "react-native";
import { supabase } from "../../services/core/supabase";
import { useAuthStore } from "../../store/useAuthStore";
import { useAppTheme } from "../../theme";
import AppLogger from "../../utils/logger";
import { useSettingsStore } from "../../store/useSettingsStore";
import { UserService } from "../../services/user/user";

// UI Components
import { AppScreen } from "../../components/ui/AppScreen";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { AppButton } from "../../components/ui/AppButton";
import { Input } from "../../components/ui/Input";
import { AiRoutingSettingsCard } from "../../ai/components/AiRoutingSettingsCard";

export const SettingsScreen = () => {
  const { user, signOut } = useAuthStore();
  const { colors, spacing, isDarkMode } = useAppTheme();
  const { showAiInsights, setAiInsights } = useSettingsStore();

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Payday & Buffer States
  const [paydayDay, setPaydayDay] = useState("1");
  const [minimumSafeBuffer, setMinimumSafeBuffer] = useState("0");
  const [isLoadingSettings, setIsLoadingSettings] = useState(false);

  // Partner Link states
  const [partnerEmail, setPartnerEmail] = useState("");
  const [linkedPartner, setLinkedPartner] = useState<string | null>(null);
  const [incomingInvites, setIncomingInvites] = useState<any[]>([]);
  const [sentInvites, setSentInvites] = useState<any[]>([]);
  const [isSharing, setIsSharing] = useState(false);

  useEffect(() => {
    fetchLinkedPartner();
    fetchProfileSettings();
  }, []);

  const fetchProfileSettings = async () => {
    try {
      const data = await UserService.getProfile();
      if (data) {
        setPaydayDay(String(data.payday_day ?? 1));
        setMinimumSafeBuffer(String(data.minimum_safe_buffer ?? 0));
        useSettingsStore.getState().hydrateFromProfile(data);
      }
    } catch (err: any) {
      console.error("Error fetching profile settings:", err.message);
    }
  };

  const handleUpdateProfileSettings = async () => {
    const day = parseInt(paydayDay, 10);
    if (isNaN(day) || day < 1 || day > 31) {
      Alert.alert("Error", "Payday Day must be a number between 1 and 31");
      return;
    }
    const buffer = parseFloat(minimumSafeBuffer);
    if (isNaN(buffer) || buffer < 0) {
      Alert.alert("Error", "Minimum Safe Buffer must be a valid positive number");
      return;
    }

    setIsLoadingSettings(true);
    try {
      await UserService.updateProfile({
        payday_day: day,
        minimum_safe_buffer: buffer,
      });
      Alert.alert("Success", "Payday and Buffer settings updated successfully!");
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setIsLoadingSettings(false);
    }
  };

  const fetchLinkedPartner = async () => {
    try {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();
      if (currentUser) {
        // 1. Fetch active partner (sent)
        const { data: sentActive } = await supabase
          .from("profile_shares")
          .select("*")
          .eq("sharer_id", currentUser.id)
          .eq("status", "accepted");

        if (sentActive && sentActive.length > 0) {
          setLinkedPartner(sentActive[0].shared_with_email);
        } else {
          // Fetch active partner (received)
          const { data: receivedActive } = await supabase
            .from("profile_shares")
            .select("*")
            .eq("shared_with_user_id", currentUser.id)
            .eq("status", "accepted");

          if (receivedActive && receivedActive.length > 0) {
            const { data: partnerProfile } = await supabase
              .from("profiles")
              .select("email")
              .eq("id", receivedActive[0].sharer_id)
              .single();
            if (partnerProfile) {
              setLinkedPartner(partnerProfile.email);
            }
          } else {
            setLinkedPartner(null);
          }
        }

        // 2. Fetch pending sent invites
        const { data: sentPending } = await supabase
          .from("profile_shares")
          .select("*")
          .eq("sharer_id", currentUser.id)
          .eq("status", "pending");
        setSentInvites(sentPending || []);

        // 3. Fetch pending received invites
        const { data: receivedPending } = await supabase
          .from("profile_shares")
          .select("*")
          .ilike("shared_with_email", currentUser.email || "")
          .eq("status", "pending");

        if (receivedPending && receivedPending.length > 0) {
          const sharerIds = receivedPending.map((r: any) => r.sharer_id);
          const { data: profiles } = await supabase
            .from("profiles")
            .select("id, email")
            .in("id", sharerIds);

          const mappedReceived = receivedPending.map((r: any) => ({
            ...r,
            sharer_email:
              profiles?.find((p: any) => p.id === r.sharer_id)?.email ||
              "Unknown",
          }));
          setIncomingInvites(mappedReceived);
        } else {
          setIncomingInvites([]);
        }
      }
    } catch (err) {
      console.error("Error fetching partner data:", err);
    }
  };

  const handleAcceptInvite = async (inviteId: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from("profile_shares")
        .update({ status: "accepted" })
        .eq("id", inviteId);

      if (error) throw error;
      Alert.alert(
        "Success",
        "Invitation accepted! Your accounts are now bidirectionally linked.",
      );
      fetchLinkedPartner();
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeclineInvite = async (inviteId: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase
        .from("profile_shares")
        .delete()
        .eq("id", inviteId);

      if (error) throw error;
      Alert.alert("Success", "Invitation declined.");
      fetchLinkedPartner();
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLinkPartner = async () => {
    if (!partnerEmail.trim()) {
      Alert.alert("Error", "Please enter an email address");
      return;
    }

    setIsSharing(true);
    try {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();
      if (currentUser) {
        // Send pending share invitation (requires partner confirmation)
        const { error } = await supabase.from("profile_shares").insert({
          sharer_id: currentUser.id,
          shared_with_email: partnerEmail.trim().toLowerCase(),
          status: "pending",
        });

        if (error) throw error;

        Alert.alert(
          "Invitation Sent",
          `A partnership invitation was sent to ${partnerEmail}. They can confirm and accept it in their own Settings screen!`,
        );
        setPartnerEmail("");
        fetchLinkedPartner();
      }
    } catch (err: any) {
      Alert.alert("Error", err.message);
    } finally {
      setIsSharing(false);
    }
  };

  const handleUnlinkPartner = async () => {
    Alert.alert(
      "Unlink Partner",
      "Are you sure you want to unlink your accounts? You will no longer see each other's transactions, accounts, custom categories, or analytics.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Unlink",
          style: "destructive",
          onPress: async () => {
            setIsLoading(true);
            try {
              const {
                data: { user: currentUser },
              } = await supabase.auth.getUser();
              if (currentUser) {
                // Delete active share record (where currentUser is sharer OR partner)
                const { error } = await supabase
                  .from("profile_shares")
                  .delete()
                  .or(
                    `sharer_id.eq.${currentUser.id},shared_with_user_id.eq.${currentUser.id}`,
                  );

                if (error) throw error;
                Alert.alert(
                  "Success",
                  "Accounts have been successfully unlinked.",
                );
                setLinkedPartner(null);
                fetchLinkedPartner();
              }
            } catch (err: any) {
              Alert.alert("Error", err.message);
            } finally {
              setIsLoading(false);
            }
          },
        },
      ],
    );
  };

  const handleUpdatePassword = async () => {
    if (!newPassword || newPassword !== confirmPassword) {
      Alert.alert("Error", "Passwords do not match");
      return;
    }

    setIsLoading(true);
    AppLogger.auth("Attempting password update");
    const { error } = await supabase.auth.updateUser({ password: newPassword });

    if (error) {
      AppLogger.error("Password update failed:", error.message);
      Alert.alert("Error", error.message);
    } else {
      AppLogger.auth("Password updated successfully");
      Alert.alert("Success", "Password has been updated");
      setNewPassword("");
      setConfirmPassword("");
    }
    setIsLoading(false);
  };

  const handleLogout = async () => {
    Alert.alert("Logout", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Logout",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
          } catch (error: any) {
            AppLogger.error("Logout failed:", error.message);
          }
        },
      },
    ]);
  };

  return (
    <AppScreen withSafeArea={true} scrollable={true}>
      <View style={{ padding: spacing.md, paddingBottom: 60 }}>
        {/* Title */}
        <AppText
          variant="screenTitle"
          weight="bold"
          style={{ marginBottom: spacing.md }}
        >
          Settings
        </AppText>

        {/* Account Info */}
        <AppCard variant="default" style={styles.card}>
          <AppText variant="cardTitle" weight="bold">
            Account Info
          </AppText>
          <AppText
            variant="body"
            color="textSecondary"
            style={{ marginTop: spacing.xs }}
          >
            Logged in as: {user?.email}
          </AppText>
        </AppCard>

        {/* AI Preferences */}
        <AppCard variant="default" style={styles.card}>
          <View style={styles.settingRow}>
            <View style={{ flex: 1, paddingRight: spacing.md }}>
              <AppText variant="cardTitle" weight="bold">
                Smart AI Insights ✨
              </AppText>
              <AppText
                variant="caption"
                color="textSecondary"
                style={{ marginTop: 4, lineHeight: 16 }}
              >
                Show analytical wealth-coaching insights and limit caps on each
                cockpit screen.
              </AppText>
            </View>
            <Switch
              value={showAiInsights}
              onValueChange={setAiInsights}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#ffffff"
            />
          </View>
        </AppCard>

        {/* AI Provider Priority Order (Auto Mode) */}
        <AiRoutingSettingsCard />

        {/* Payday & Buffer Settings */}
        <AppCard variant="default" style={styles.card}>
          <AppText
            variant="cardTitle"
            weight="bold"
            style={{ marginBottom: spacing.md }}
          >
            Payday & Buffer Settings 💰
          </AppText>
          <Input
            label="Payday Day of Month (1-31)"
            placeholder="e.g. 25"
            value={paydayDay}
            onChangeText={setPaydayDay}
            keyboardType="numeric"
          />
          <Input
            label="Minimum Safe Buffer (£)"
            placeholder="e.g. 500"
            value={minimumSafeBuffer}
            onChangeText={setMinimumSafeBuffer}
            keyboardType="numeric"
          />
          <AppButton
            title="Save Payday Settings"
            onPress={handleUpdateProfileSettings}
            isLoading={isLoadingSettings}
            style={{ marginTop: spacing.sm }}
          />
        </AppCard>

        {/* Partner Workspace Share */}
        <AppCard variant="elevated" style={styles.card}>
          <AppText
            variant="cardTitle"
            weight="bold"
            style={{ marginBottom: spacing.sm }}
          >
            Partner Workspace Share (👥 Full App)
          </AppText>
          {linkedPartner ? (
            <View>
              <View
                style={[
                  styles.partnerContainer,
                  {
                    backgroundColor: isDarkMode ? "#052E16" : "#F0FDF4",
                    borderColor: isDarkMode ? colors.primary : "#BBF7D0",
                  },
                ]}
              >
                <AppText variant="caption" weight="bold" color="success">
                  🟢 Linked Partner Account:
                </AppText>
                <AppText
                  variant="cardTitle"
                  weight="bold"
                  style={{ marginVertical: spacing.xs }}
                >
                  {linkedPartner}
                </AppText>
                <AppText
                  variant="caption"
                  color="textSecondary"
                  style={{ lineHeight: 18 }}
                >
                  Your entire app workspace is linked! Both of you can view
                  joint bank accounts, transactions, share categories, natures
                  of expenses, and spending analytics seamlessly.
                </AppText>
              </View>
              <AppButton
                title="Unlink Partner Account"
                onPress={handleUnlinkPartner}
                variant="outline"
                style={{ marginTop: spacing.md }}
              />
            </View>
          ) : (
            <View>
              <AppText
                variant="caption"
                color="textSecondary"
                style={{ lineHeight: 18, marginBottom: spacing.md }}
              >
                Link your entire app workspace (accounts, transactions,
                categories, expense natures, and analytics) with your{" "}
                {"partner's"} email address.
              </AppText>
              <Input
                placeholder="partner@example.com"
                value={partnerEmail}
                onChangeText={setPartnerEmail}
                autoCapitalize="none"
                keyboardType="email-address"
              />
              <AppButton
                title="Send Link Invitation"
                onPress={handleLinkPartner}
                isLoading={isSharing}
                style={{ marginTop: spacing.sm }}
              />

              {/* Incoming Invitations */}
              {incomingInvites.length > 0 && (
                <View style={{ marginTop: spacing.lg }}>
                  <AppText
                    variant="cardTitle"
                    weight="bold"
                    style={{ marginBottom: spacing.sm }}
                  >
                    📩 Incoming Link Invitations
                  </AppText>
                  {incomingInvites.map((invite) => (
                    <View
                      key={invite.id}
                      style={[
                        styles.inviteCard,
                        {
                          borderColor: colors.primary,
                          backgroundColor: isDarkMode ? "#1E293B" : "#E6FBF4",
                        },
                      ]}
                    >
                      <AppText variant="body" style={{ lineHeight: 20 }}>
                        <AppText weight="bold">{invite.sharer_email}</AppText>{" "}
                        wants to link app accounts with you.
                      </AppText>
                      <View style={styles.inviteButtons}>
                        <AppButton
                          title="Accept"
                          onPress={() => handleAcceptInvite(invite.id)}
                          style={{ flex: 1, minHeight: 38 }}
                        />
                        <AppButton
                          title="Decline"
                          variant="outline"
                          onPress={() => handleDeclineInvite(invite.id)}
                          style={{ flex: 1, minHeight: 38 }}
                        />
                      </View>
                    </View>
                  ))}
                </View>
              )}

              {/* Sent Invitations */}
              {sentInvites.length > 0 && (
                <View style={{ marginTop: spacing.lg }}>
                  <AppText
                    variant="cardTitle"
                    weight="bold"
                    style={{ marginBottom: spacing.sm }}
                  >
                    ✉️ Sent Invitations (Pending Partner)
                  </AppText>
                  {sentInvites.map((invite) => (
                    <View
                      key={invite.id}
                      style={[
                        styles.sentInviteItem,
                        { borderColor: colors.border },
                      ]}
                    >
                      <AppText variant="body" color="textSecondary">
                        Waiting for:{" "}
                        <AppText weight="bold">
                          {invite.shared_with_email}
                        </AppText>
                      </AppText>
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}
        </AppCard>

        {/* Security Section */}
        <AppCard variant="default" style={styles.card}>
          <AppText
            variant="cardTitle"
            weight="bold"
            style={{ marginBottom: spacing.sm }}
          >
            Security
          </AppText>
          <Input
            label="New Password"
            placeholder="••••••••"
            value={newPassword}
            onChangeText={setNewPassword}
            secureTextEntry
          />
          <Input
            label="Confirm New Password"
            placeholder="••••••••"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
          />
          <AppButton
            title="Update Password"
            onPress={handleUpdatePassword}
            isLoading={isLoading}
            variant="outline"
            style={{ marginTop: spacing.sm }}
          />
        </AppCard>

        {/* Footer Section */}
        <View style={[styles.footer, { marginTop: spacing.xl }]}>
          <AppButton title="Logout" onPress={handleLogout} variant="danger" />
          <AppText
            variant="caption"
            color="textSecondary"
            align="center"
            style={{ marginTop: spacing.md }}
          >
            Version 1.0.0
          </AppText>
        </View>
      </View>
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  partnerContainer: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
  },
  inviteCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  inviteButtons: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
  sentInviteItem: {
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  footer: {
    width: "100%",
  },
});
