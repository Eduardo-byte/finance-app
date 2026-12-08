import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { X, ArrowRightLeft } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";
import { SettlementsService } from "../../services/settlements/settlements";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import { formatGbp } from "../../utils/formatters";

export interface SettlementAccountOption {
  id: string;
  name: string;
  balance: number;
  user_id?: string;
  is_joint?: boolean;
}

interface SettleUpModalProps {
  visible: boolean;
  onClose: () => void;
  onSettled: () => void;
  currentUserId: string;
  partnerId: string | null;
  partnerName: string;
  netOwedToMe: number;
  accounts: SettlementAccountOption[];
}

type SettlementDirection = "partner_to_me" | "me_to_partner";

interface AccountChipRowProps {
  label: string;
  accounts: SettlementAccountOption[];
  selectedId: string | null;
  onSelect: (accountId: string | null) => void;
}

const AccountChipRow = ({
  label,
  accounts,
  selectedId,
  onSelect,
}: AccountChipRowProps) => {
  const { colors, radius } = useAppTheme();
  if (accounts.length === 0) return null;

  return (
    <View style={{ marginTop: 8 }}>
      <AppText
        variant="label"
        weight="semibold"
        color="textSecondary"
        style={{ marginBottom: 6 }}
      >
        {label}
      </AppText>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipRow}
      >
        <TouchableOpacity
          style={[
            styles.accountChip,
            {
              borderRadius: radius.full,
              borderColor: selectedId === null ? colors.primary : colors.border,
              backgroundColor:
                selectedId === null ? colors.primary : colors.surfaceMuted,
            },
          ]}
          onPress={() => onSelect(null)}
        >
          <AppText
            variant="caption"
            weight="semibold"
            color={selectedId === null ? "white" : "textPrimary"}
          >
            Ledger only
          </AppText>
        </TouchableOpacity>
        {accounts.map((account) => {
          const isSelected = selectedId === account.id;
          return (
            <TouchableOpacity
              key={account.id}
              style={[
                styles.accountChip,
                {
                  borderRadius: radius.full,
                  borderColor: isSelected ? colors.primary : colors.border,
                  backgroundColor: isSelected
                    ? colors.primary
                    : colors.surfaceMuted,
                },
              ]}
              onPress={() => onSelect(account.id)}
            >
              <AppText
                variant="caption"
                weight="semibold"
                color={isSelected ? "white" : "textPrimary"}
              >
                {account.name} ({formatGbp(account.balance)})
              </AppText>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

export const SettleUpModal = ({
  visible,
  onClose,
  onSettled,
  currentUserId,
  partnerId,
  partnerName,
  netOwedToMe,
  accounts,
}: SettleUpModalProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const [direction, setDirection] =
    useState<SettlementDirection>("partner_to_me");
  const [amountText, setAmountText] = useState("");
  const [note, setNote] = useState("");
  const [fromAccountId, setFromAccountId] = useState<string | null>(null);
  const [toAccountId, setToAccountId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    if (!visible) return;
    setDirection(netOwedToMe > 0 ? "partner_to_me" : "me_to_partner");
    setAmountText(
      Math.abs(netOwedToMe) >= 0.01 ? Math.abs(netOwedToMe).toFixed(2) : "",
    );
    setNote("");
    setFromAccountId(null);
    setToAccountId(null);
    setErrorMessage(null);
    setIsSubmitting(false);
    isSubmittingRef.current = false;
  }, [visible, netOwedToMe]);

  const fromUserId = direction === "me_to_partner" ? currentUserId : partnerId;
  const toUserId = direction === "me_to_partner" ? partnerId : currentUserId;

  const eligibleFromAccounts = accounts.filter(
    (account) =>
      account.is_joint || (fromUserId && account.user_id === fromUserId),
  );

  const eligibleToAccounts = accounts.filter(
    (account) =>
      account.id !== fromAccountId &&
      (account.is_joint || (toUserId && account.user_id === toUserId)),
  );

  const handleDirectionChange = (nextDirection: SettlementDirection) => {
    setDirection(nextDirection);
    setFromAccountId(null);
    setToAccountId(null);
    setErrorMessage(null);
  };

  const handleSubmit = async () => {
    if (isSubmittingRef.current) return;

    if (!partnerId) {
      setErrorMessage(
        "Link your partner in Settings before recording a settlement.",
      );
      return;
    }

    const parsedAmount = Number(amountText.trim().replace(/,/g, ""));
    if (!Number.isFinite(parsedAmount) || parsedAmount < 0.01) {
      setErrorMessage("Enter a valid amount of at least £0.01.");
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await SettlementsService.create({
        from_user_id: fromUserId,
        to_user_id: toUserId,
        from_account_id: fromAccountId,
        to_account_id: toAccountId,
        amount: Number(parsedAmount.toFixed(2)),
        note: note.trim() || `Settlement with ${partnerName}`,
      });
      useFinanceRefreshStore.getState().triggerRefresh("settlements");
      onSettled();
      onClose();
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't save your settlement. Please try again.";
      setErrorMessage(message);
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.backdrop}
      >
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderTopLeftRadius: radius.xl,
              borderTopRightRadius: radius.xl,
              padding: spacing.lg,
            },
          ]}
        >
          <View style={styles.headerRow}>
            <View style={styles.titleRow}>
              <ArrowRightLeft size={20} color={colors.primary} />
              <AppText
                variant="sectionTitle"
                weight="bold"
                style={{ marginLeft: 8 }}
              >
                Settle Up
              </AppText>
            </View>
            <TouchableOpacity
              onPress={onClose}
              disabled={isSubmitting}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Close settle up modal"
            >
              <X size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: spacing.md }}
          >
            <AppText
              variant="caption"
              color="textSecondary"
              style={{ marginBottom: spacing.sm }}
            >
              Record a full or partial payment to update your Couple Ledger
              without inflating income or spending.
            </AppText>

            <AppText
              variant="label"
              weight="semibold"
              color="textSecondary"
              style={{ marginBottom: 6 }}
            >
              Who paid whom?
            </AppText>
            <View style={styles.directionRow}>
              <TouchableOpacity
                style={[
                  styles.directionPill,
                  {
                    borderRadius: radius.md,
                    borderColor:
                      direction === "partner_to_me"
                        ? colors.primary
                        : colors.border,
                    backgroundColor:
                      direction === "partner_to_me"
                        ? colors.primary
                        : colors.surfaceMuted,
                  },
                ]}
                onPress={() => handleDirectionChange("partner_to_me")}
                activeOpacity={0.75}
              >
                <AppText
                  variant="caption"
                  weight="semibold"
                  color={direction === "partner_to_me" ? "white" : "textPrimary"}
                  numberOfLines={1}
                >
                  {partnerName} paid me
                </AppText>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.directionPill,
                  {
                    borderRadius: radius.md,
                    borderColor:
                      direction === "me_to_partner"
                        ? colors.primary
                        : colors.border,
                    backgroundColor:
                      direction === "me_to_partner"
                        ? colors.primary
                        : colors.surfaceMuted,
                  },
                ]}
                onPress={() => handleDirectionChange("me_to_partner")}
                activeOpacity={0.75}
              >
                <AppText
                  variant="caption"
                  weight="semibold"
                  color={direction === "me_to_partner" ? "white" : "textPrimary"}
                  numberOfLines={1}
                >
                  I paid {partnerName}
                </AppText>
              </TouchableOpacity>
            </View>

            <Input
              label="Amount (£)"
              value={amountText}
              onChangeText={(text) => {
                setAmountText(text);
                setErrorMessage(null);
              }}
              keyboardType="decimal-pad"
              placeholder="0.00"
            />

            <Input
              label="Note (optional)"
              value={note}
              onChangeText={setNote}
              placeholder="e.g. Monzo transfer for shared dinner"
            />

            <AccountChipRow
              label="From account (optional)"
              accounts={eligibleFromAccounts}
              selectedId={fromAccountId}
              onSelect={(accountId) => {
                setFromAccountId(accountId);
                if (accountId && toAccountId === accountId) {
                  setToAccountId(null);
                }
              }}
            />

            <AccountChipRow
              label="To account (optional)"
              accounts={eligibleToAccounts}
              selectedId={toAccountId}
              onSelect={setToAccountId}
            />

            {errorMessage ? (
              <AppText
                variant="caption"
                color="danger"
                style={{ marginTop: spacing.sm }}
              >
                {errorMessage}
              </AppText>
            ) : null}

            <View style={[styles.footerRow, { marginTop: spacing.md }]}>
              <AppButton
                title="Cancel"
                variant="secondary"
                onPress={onClose}
                disabled={isSubmitting}
                style={styles.footerBtn}
              />
              <AppButton
                title="Confirm Settlement"
                variant="primary"
                onPress={handleSubmit}
                isLoading={isSubmitting}
                style={styles.footerBtn}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "flex-end",
  },
  sheet: {
    maxHeight: "88%",
    borderTopWidth: 1,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  directionRow: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 8,
  },
  directionPill: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  chipRow: {
    gap: 8,
    paddingVertical: 2,
  },
  accountChip: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  footerRow: {
    flexDirection: "row",
    gap: 10,
  },
  footerBtn: {
    flex: 1,
  },
});
