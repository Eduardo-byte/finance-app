import React, { useRef, useState } from "react";
import { View, StyleSheet, Alert } from "react-native";
import { Users, CheckCircle2, Mail, Send } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";
import {
  HouseholdService,
  HouseholdStatusResponse,
} from "../../services/household/household";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";

interface HouseholdSettingsCardProps {
  household: HouseholdStatusResponse | null;
  onHouseholdUpdated: (next: HouseholdStatusResponse) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const HouseholdSettingsCard = ({
  household,
  onHouseholdUpdated,
}: HouseholdSettingsCardProps) => {
  const { colors, spacing, isDarkMode } = useAppTheme();

  const [partnerEmail, setPartnerEmail] = useState("");
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const busyRef = useRef(false);

  const runMutation = async (
    actionKey: string,
    work: () => Promise<void>,
  ) => {
    if (busyRef.current) return;
    busyRef.current = true;
    setBusyAction(actionKey);
    setErrorMessage(null);
    try {
      await work();
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "Something went wrong updating your household link.";
      setErrorMessage(message);
    } finally {
      busyRef.current = false;
      setBusyAction(null);
    }
  };

  const handleInvitePartner = () => {
    const normalized = partnerEmail.trim().toLowerCase();
    if (!normalized || !EMAIL_PATTERN.test(normalized)) {
      setErrorMessage("Enter a valid email address for your partner.");
      return;
    }

    runMutation("invite", async () => {
      const response = await HouseholdService.invitePartner(normalized);
      onHouseholdUpdated(response.household);
      setPartnerEmail("");
      Alert.alert(
        "Invitation sent",
        `We sent a household invite to ${normalized}. They can accept it from their Settings screen.`,
      );
    });
  };

  const handleAcceptInvite = (inviteId: string) => {
    runMutation(`accept:${inviteId}`, async () => {
      const response = await HouseholdService.acceptInvite(inviteId);
      onHouseholdUpdated(response.household);
      useFinanceRefreshStore.getState().triggerRefresh("household");
      Alert.alert(
        "Partner linked",
        "Your household workspace is now linked. Private items always stay hidden from each other.",
      );
    });
  };

  const handleCancelOrDeclineInvite = (
    inviteId: string,
    mode: "decline" | "cancel",
  ) => {
    runMutation(`cancel:${inviteId}`, async () => {
      const response = await HouseholdService.cancelInvite(inviteId);
      onHouseholdUpdated(response.household);
      Alert.alert(
        mode === "decline" ? "Invitation declined" : "Invitation cancelled",
        mode === "decline"
          ? "The household invitation has been declined."
          : "Your pending invitation has been cancelled.",
      );
    });
  };

  const handleConfirmUnlink = () => {
    Alert.alert(
      "Unlink partner account",
      "Are you sure you want to unlink your household? Shared accounts, splits, and household views will no longer be linked.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Unlink",
          style: "destructive",
          onPress: () => {
            runMutation("unlink", async () => {
              const response = await HouseholdService.unlinkPartner();
              onHouseholdUpdated(response.household);
              useFinanceRefreshStore.getState().triggerRefresh("household");
              Alert.alert(
                "Partner unlinked",
                "Your accounts are no longer linked in a shared household.",
              );
            });
          },
        },
      ],
    );
  };

  const partner = household?.partner ?? null;
  const incomingInvites = household?.incomingInvites ?? [];
  const sentInvites = household?.sentInvites ?? [];

  return (
    <AppCard variant="elevated" style={styles.card}>
      <View style={styles.headerRow}>
        <Users size={18} color={colors.primary} />
        <AppText variant="cardTitle" weight="bold" style={{ marginLeft: 8 }}>
          Partner Household Sharing
        </AppText>
      </View>

      {partner ? (
        <View style={{ marginTop: spacing.sm }}>
          <View
            style={[
              styles.partnerContainer,
              {
                backgroundColor: isDarkMode ? "#052E16" : "#F0FDF4",
                borderColor: isDarkMode ? colors.primary : "#BBF7D0",
              },
            ]}
          >
            <View style={styles.linkedRow}>
              <CheckCircle2 size={16} color={colors.success} />
              <AppText
                variant="caption"
                weight="bold"
                color="success"
                style={{ marginLeft: 6 }}
              >
                Linked Partner Account
              </AppText>
            </View>
            <AppText
              variant="cardTitle"
              weight="bold"
              style={{ marginTop: spacing.xs }}
            >
              {partner.displayName}
            </AppText>
            {partner.email ? (
              <AppText
                variant="caption"
                color="textSecondary"
                style={{ marginTop: 2 }}
              >
                {partner.email}
              </AppText>
            ) : null}
            <AppText
              variant="caption"
              color="textSecondary"
              style={{ marginTop: spacing.xs, lineHeight: 18 }}
            >
              Joint accounts, shared splits, and household summaries stay in
              sync while items marked Private remain visible only to you.
            </AppText>
          </View>

          <AppButton
            title="Unlink Partner Account"
            onPress={handleConfirmUnlink}
            isLoading={busyAction === "unlink"}
            disabled={busyAction !== null && busyAction !== "unlink"}
            variant="outline"
            style={{ marginTop: spacing.md }}
          />
        </View>
      ) : (
        <View style={{ marginTop: spacing.sm }}>
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ lineHeight: 18, marginBottom: spacing.sm }}
          >
            Invite your partner to share joint accounts, split expenses, and
            compare Personal vs Household views safely.
          </AppText>

          <Input
            label="Partner Email Address"
            placeholder="partner@example.com"
            value={partnerEmail}
            onChangeText={(text) => {
              setPartnerEmail(text);
              setErrorMessage(null);
            }}
            autoCapitalize="none"
            keyboardType="email-address"
          />

          <AppButton
            title="Send Link Invitation"
            onPress={handleInvitePartner}
            isLoading={busyAction === "invite"}
            disabled={busyAction !== null && busyAction !== "invite"}
            style={{ marginTop: spacing.sm }}
          />

          {/* Incoming Invitations */}
          {incomingInvites.length > 0 && (
            <View style={{ marginTop: spacing.lg }}>
              <View style={styles.subHeaderRow}>
                <Mail size={16} color={colors.primary} />
                <AppText
                  variant="cardTitle"
                  weight="bold"
                  style={{ marginLeft: 6 }}
                >
                  Incoming Invitations
                </AppText>
              </View>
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
                    <AppText weight="bold">
                      {invite.sharerName || invite.sharerEmail || "A user"}
                    </AppText>{" "}
                    wants to link a household workspace with you.
                  </AppText>
                  {invite.sharerEmail ? (
                    <AppText
                      variant="caption"
                      color="textSecondary"
                      style={{ marginTop: 2 }}
                    >
                      {invite.sharerEmail}
                    </AppText>
                  ) : null}
                  <View style={styles.inviteButtons}>
                    <AppButton
                      title="Accept"
                      onPress={() => handleAcceptInvite(invite.id)}
                      isLoading={busyAction === `accept:${invite.id}`}
                      disabled={busyAction !== null}
                      style={{ flex: 1, minHeight: 40 }}
                    />
                    <AppButton
                      title="Decline"
                      variant="outline"
                      onPress={() =>
                        handleCancelOrDeclineInvite(invite.id, "decline")
                      }
                      isLoading={busyAction === `cancel:${invite.id}`}
                      disabled={busyAction !== null}
                      style={{ flex: 1, minHeight: 40 }}
                    />
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* Sent Invitations */}
          {sentInvites.length > 0 && (
            <View style={{ marginTop: spacing.lg }}>
              <View style={styles.subHeaderRow}>
                <Send size={16} color={colors.primary} />
                <AppText
                  variant="cardTitle"
                  weight="bold"
                  style={{ marginLeft: 6 }}
                >
                  Pending Sent Invitations
                </AppText>
              </View>
              {sentInvites.map((invite) => (
                <View
                  key={invite.id}
                  style={[
                    styles.sentInviteItem,
                    { borderColor: colors.border },
                  ]}
                >
                  <View style={{ flex: 1, paddingRight: spacing.sm }}>
                    <AppText variant="caption" color="textSecondary">
                      Waiting for partner to accept
                    </AppText>
                    <AppText variant="body" weight="semibold">
                      {invite.sharedWithEmail}
                    </AppText>
                  </View>
                  <AppButton
                    title="Cancel"
                    variant="ghost"
                    onPress={() =>
                      handleCancelOrDeclineInvite(invite.id, "cancel")
                    }
                    isLoading={busyAction === `cancel:${invite.id}`}
                    disabled={busyAction !== null}
                    style={{ minHeight: 36, paddingHorizontal: 10 }}
                  />
                </View>
              ))}
            </View>
          )}
        </View>
      )}

      {errorMessage ? (
        <AppText
          variant="caption"
          color="danger"
          style={{ marginTop: spacing.sm }}
        >
          {errorMessage}
        </AppText>
      ) : null}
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
  subHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
  },
  linkedRow: {
    flexDirection: "row",
    alignItems: "center",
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
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
});
