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
import { X, ArrowUpRight, ArrowDownLeft } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import {
  SavingContributionReasonKind,
  SavingGoalRecord,
  SavingsService,
} from "../../services/savings/savings";
import { AccountRecord } from "../../services/accounts/accounts";
import { WITHDRAWAL_REASON_OPTIONS } from "../../utils/savingsMetrics";
import { formatGbp } from "../../utils/formatters";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";
import { ChipOptionGroup } from "../ui/ChipOptionGroup";

export type SavingTransferMode = "contribute" | "withdraw";

interface SavingTransferModalProps {
  visible: boolean;
  mode: SavingTransferMode;
  goal: SavingGoalRecord | null;
  accounts: AccountRecord[];
  onClose: () => void;
  onCompleted: () => void;
}

export const SavingTransferModal = ({
  visible,
  mode,
  goal,
  accounts,
  onClose,
  onCompleted,
}: SavingTransferModalProps) => {
  const { colors, spacing, radius } = useAppTheme();

  const [amountText, setAmountText] = useState("");
  const [accountId, setAccountId] = useState<string | null>(null);
  const [reasonKind, setReasonKind] =
    useState<SavingContributionReasonKind>("goal_transfer");
  const [note, setNote] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    if (!visible) return;
    setAmountText("");
    setAccountId(null);
    setReasonKind(
      goal?.goal_type === "emergency_fund" ? "emergency_use" : "goal_transfer",
    );
    setNote("");
    setErrorMessage(null);
    setIsSubmitting(false);
    isSubmittingRef.current = false;
  }, [visible, mode, goal]);

  const isContribute = mode === "contribute";

  const handleSubmit = async () => {
    if (!goal || isSubmittingRef.current) return;

    const parsedAmount = Number(amountText.trim().replace(/,/g, ""));
    if (!Number.isFinite(parsedAmount) || parsedAmount < 0.01) {
      setErrorMessage("Enter a valid amount of at least £0.01.");
      return;
    }

    if (!isContribute && parsedAmount > (goal.current_amount ?? 0)) {
      setErrorMessage(
        `You can withdraw up to ${formatGbp(goal.current_amount ?? 0)} from this goal.`,
      );
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      if (isContribute) {
        await SavingsService.contribute(goal.id, {
          amount: Number(parsedAmount.toFixed(2)),
          from_account_id: accountId,
          note: note.trim() || null,
        });
      } else {
        await SavingsService.withdraw(goal.id, {
          amount: Number(parsedAmount.toFixed(2)),
          to_account_id: accountId,
          reason_kind: reasonKind,
          note: note.trim() || null,
        });
      }
      useFinanceRefreshStore.getState().triggerRefresh("savings");
      onCompleted();
      onClose();
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : `We couldn't complete this ${isContribute ? "contribution" : "withdrawal"}.`;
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
        style={styles.modalOverlay}
      >
        <View
          style={[
            styles.modalContent,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.modalHeader}>
            <View style={styles.titleRow}>
              {isContribute ? (
                <ArrowUpRight size={20} color={colors.primary} />
              ) : (
                <ArrowDownLeft size={20} color={colors.warning} />
              )}
              <AppText
                variant="sectionTitle"
                weight="bold"
                style={{ marginLeft: 6, flex: 1 }}
                numberOfLines={1}
              >
                {isContribute ? "Contribute to" : "Withdraw from"}{" "}
                {goal?.name || "Goal"}
              </AppText>
            </View>
            <TouchableOpacity
              onPress={onClose}
              disabled={isSubmitting}
              style={{ padding: 4 }}
            >
              <X color={colors.textSecondary} size={20} />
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
              style={{ marginBottom: spacing.sm, lineHeight: 18 }}
            >
              Logged as an internal savings transfer — never counted as new
              income or consumption spending. Current balance:{" "}
              {formatGbp(goal?.current_amount ?? 0)}.
            </AppText>

            <Input
              label={`${isContribute ? "Contribution" : "Withdrawal"} Amount (£)`}
              placeholder="0.00"
              keyboardType="decimal-pad"
              value={amountText}
              onChangeText={(text) => {
                setAmountText(text);
                setErrorMessage(null);
              }}
            />

            {!isContribute && (
              <ChipOptionGroup
                label="Reason for Withdrawal"
                options={WITHDRAWAL_REASON_OPTIONS}
                selectedValue={reasonKind}
                onSelect={setReasonKind}
              />
            )}

            {accounts.length > 0 && (
              <View style={{ marginTop: spacing.md }}>
                <AppText
                  variant="label"
                  weight="semibold"
                  color="textSecondary"
                  style={{ marginBottom: 6 }}
                >
                  {isContribute
                    ? "From account (optional)"
                    : "Transfer to account (optional)"}
                </AppText>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipRow}
                >
                  <TouchableOpacity
                    style={[
                      styles.chip,
                      {
                        borderRadius: radius.full,
                        borderColor:
                          accountId === null ? colors.primary : colors.border,
                        backgroundColor:
                          accountId === null
                            ? colors.primary
                            : colors.surfaceMuted,
                      },
                    ]}
                    onPress={() => setAccountId(null)}
                  >
                    <AppText
                      variant="caption"
                      weight="semibold"
                      color={accountId === null ? "white" : "textPrimary"}
                    >
                      Goal ledger only
                    </AppText>
                  </TouchableOpacity>
                  {accounts.map((account) => {
                    const selected = accountId === account.id;
                    return (
                      <TouchableOpacity
                        key={account.id}
                        style={[
                          styles.chip,
                          {
                            borderRadius: radius.full,
                            borderColor: selected
                              ? colors.primary
                              : colors.border,
                            backgroundColor: selected
                              ? colors.primary
                              : colors.surfaceMuted,
                          },
                        ]}
                        onPress={() => setAccountId(account.id)}
                      >
                        <AppText
                          variant="caption"
                          weight="semibold"
                          color={selected ? "white" : "textPrimary"}
                        >
                          {account.name} ({formatGbp(account.balance)})
                        </AppText>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            <Input
              label="Note (optional)"
              placeholder={
                isContribute
                  ? "e.g. Monthly payday transfer"
                  : "e.g. Car repair or holiday booking"
              }
              value={note}
              onChangeText={setNote}
              containerStyle={{ marginTop: spacing.md }}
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

            <View style={[styles.modalButtons, { marginTop: spacing.md }]}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={onClose}
                disabled={isSubmitting}
                style={{ flex: 1, marginRight: spacing.sm }}
              />
              <AppButton
                title={isContribute ? "Confirm Deposit" : "Confirm Withdrawal"}
                onPress={handleSubmit}
                isLoading={isSubmitting}
                style={{ flex: 1 }}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "flex-end",
  },
  modalContent: {
    maxHeight: "88%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    paddingRight: 8,
  },
  chipRow: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  modalButtons: {
    flexDirection: "row",
  },
});
