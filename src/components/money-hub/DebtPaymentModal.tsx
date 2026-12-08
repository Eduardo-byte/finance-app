import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { CheckCircle2, PoundSterling, X } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import {
  DebtPaymentKind,
  DebtRecord,
  DebtsService,
} from "../../services/debts/debts";
import { AccountRecord } from "../../services/accounts/accounts";
import {
  DEBT_PAYMENT_KIND_OPTIONS,
  getTodayLocalYmd,
  isValidYmdDate,
  parseOptionalMoneyInput,
} from "../../utils/debtFormatting";
import { formatGbp } from "../../utils/formatters";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";
import { ChipOptionGroup } from "../ui/ChipOptionGroup";

export type DebtPaymentModalMode = "payment" | "mark_paid";

interface DebtPaymentModalProps {
  visible: boolean;
  mode: DebtPaymentModalMode;
  debt: DebtRecord | null;
  accounts: AccountRecord[];
  onClose: () => void;
  onCompleted: () => void;
}

export const DebtPaymentModal = ({
  visible,
  mode,
  debt,
  accounts,
  onClose,
  onCompleted,
}: DebtPaymentModalProps) => {
  const { colors, spacing, radius } = useAppTheme();

  const [amountText, setAmountText] = useState("");
  const [paymentKind, setPaymentKind] = useState<DebtPaymentKind>("scheduled");
  const [paymentDate, setPaymentDate] = useState(getTodayLocalYmd());
  const [fromAccountId, setFromAccountId] = useState("");
  const [recordCashFlow, setRecordCashFlow] = useState(false);
  const [note, setNote] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  const isMarkPaid = mode === "mark_paid";

  useEffect(() => {
    if (!visible || !debt) return;
    setAmountText(
      isMarkPaid
        ? String(debt.outstanding_balance ?? 0)
        : String(debt.metrics.effectiveMonthlyPayment || debt.outstanding_balance || ""),
    );
    setPaymentKind("scheduled");
    setPaymentDate(getTodayLocalYmd());
    setFromAccountId(debt.linked_account_id ?? "");
    setRecordCashFlow(false);
    setNote("");
    setErrorMessage(null);
    setIsSubmitting(false);
    isSubmittingRef.current = false;
  }, [visible, debt, isMarkPaid]);

  const handleSubmit = async () => {
    if (!debt || isSubmittingRef.current) return;

    const trimmedDate = paymentDate.trim();
    if (!isValidYmdDate(trimmedDate)) {
      setErrorMessage("Enter a valid payment date in YYYY-MM-DD format.");
      return;
    }

    if (!isMarkPaid) {
      const parsedAmount = parseOptionalMoneyInput(amountText);
      if (parsedAmount === null || !Number.isFinite(parsedAmount) || parsedAmount < 0.01) {
        setErrorMessage("Enter a valid payment amount of at least £0.01.");
        return;
      }

      isSubmittingRef.current = true;
      setIsSubmitting(true);
      setErrorMessage(null);

      try {
        await DebtsService.recordPayment(debt.id, {
          amount: Number(parsedAmount.toFixed(2)),
          payment_kind: paymentKind,
          payment_date: trimmedDate,
          from_account_id: fromAccountId || null,
          create_transaction: Boolean(recordCashFlow && fromAccountId),
          note: note.trim() || null,
        });
        useFinanceRefreshStore.getState().triggerRefresh("debts");
        onCompleted();
        onClose();
      } catch (error) {
        const message =
          error instanceof Error && error.message
            ? error.message
            : "We couldn't record this debt payment right now.";
        setErrorMessage(message);
      } finally {
        isSubmittingRef.current = false;
        setIsSubmitting(false);
      }
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      await DebtsService.markPaidOff(debt.id, {
        payment_date: trimmedDate,
        record_final_payment: Boolean(recordCashFlow && debt.outstanding_balance > 0),
        from_account_id: recordCashFlow && fromAccountId ? fromAccountId : null,
        note: note.trim() || "Marked paid off",
      });
      useFinanceRefreshStore.getState().triggerRefresh("debts");
      onCompleted();
      onClose();
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't mark this debt as paid off right now.";
      setErrorMessage(message);
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const accountOptions = [
    { value: "", label: "Don't link bank account" },
    ...accounts.map((acc) => ({ value: acc.id, label: acc.name })),
  ];

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.overlay}
      >
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderTopLeftRadius: radius.xl,
              borderTopRightRadius: radius.xl,
            },
          ]}
        >
          <View
            style={[
              styles.header,
              { borderBottomColor: colors.border, padding: spacing.md },
            ]}
          >
            <View style={styles.titleRow}>
              {isMarkPaid ? (
                <CheckCircle2 size={18} color={colors.primary} />
              ) : (
                <PoundSterling size={18} color={colors.primary} />
              )}
              <AppText variant="cardTitle" weight="bold" style={{ marginLeft: 8 }}>
                {isMarkPaid ? "Mark Debt Paid Off" : "Record Debt Payment"}
              </AppText>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close payment modal"
            >
              <X size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={{ padding: spacing.md, paddingBottom: 32 }}
            keyboardShouldPersistTaps="handled"
          >
            {debt && (
              <View
                style={[
                  styles.summaryBanner,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderRadius: radius.md,
                    marginBottom: spacing.md,
                  },
                ]}
              >
                <AppText variant="body" weight="bold">
                  {debt.creditor}
                </AppText>
                <AppText variant="caption" color="textSecondary" style={{ marginTop: 2 }}>
                  Current balance: {formatGbp(debt.outstanding_balance)} ·{" "}
                  {isMarkPaid
                    ? "Your payment history will stay saved for records."
                    : `Planned monthly: ${formatGbp(debt.metrics.effectiveMonthlyPayment)}`}
                </AppText>
              </View>
            )}

            {errorMessage && (
              <View
                style={[
                  styles.errorBox,
                  {
                    borderColor: colors.danger,
                    backgroundColor: colors.surfaceMuted,
                    borderRadius: radius.md,
                    marginBottom: spacing.md,
                  },
                ]}
              >
                <AppText variant="caption" weight="semibold" color="danger">
                  {errorMessage}
                </AppText>
              </View>
            )}

            {!isMarkPaid && (
              <>
                <Input
                  label="Payment Amount (£)"
                  placeholder="150.00"
                  keyboardType="decimal-pad"
                  value={amountText}
                  onChangeText={setAmountText}
                />

                <ChipOptionGroup
                  label="Payment Kind"
                  options={DEBT_PAYMENT_KIND_OPTIONS}
                  selectedValue={paymentKind}
                  onSelect={setPaymentKind}
                />
              </>
            )}

            <View style={{ marginTop: spacing.md }}>
              <Input
                label="Payment Date (YYYY-MM-DD)"
                placeholder="2026-12-08"
                value={paymentDate}
                onChangeText={setPaymentDate}
              />
            </View>

            <View
              style={[
                styles.switchRow,
                {
                  borderColor: colors.border,
                  borderRadius: radius.md,
                  marginTop: spacing.md,
                },
              ]}
            >
              <View style={{ flex: 1, paddingRight: 10 }}>
                <AppText variant="label" weight="semibold">
                  {isMarkPaid
                    ? "Record final settlement payment"
                    : "Update bank account balance"}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  Links bank cash flow without counting principal repayment as new
                  spending.
                </AppText>
              </View>
              <Switch
                value={recordCashFlow}
                onValueChange={setRecordCashFlow}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>

            {recordCashFlow && accounts.length > 0 && (
              <ChipOptionGroup
                label="Pay From Account"
                options={accountOptions}
                selectedValue={fromAccountId}
                onSelect={setFromAccountId}
              />
            )}

            <View style={{ marginTop: spacing.md }}>
              <Input
                label="Note (Optional)"
                placeholder={
                  isMarkPaid
                    ? "e.g. Cleared in full before promo expiry"
                    : "e.g. December extra overpayment"
                }
                value={note}
                onChangeText={setNote}
              />
            </View>

            <View style={{ marginTop: spacing.lg }}>
              <AppButton
                title={isMarkPaid ? "Confirm Paid Off" : "Save Payment"}
                onPress={() => void handleSubmit()}
                isLoading={isSubmitting}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "flex-end",
  },
  sheet: {
    maxHeight: "88%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  closeBtn: {
    padding: 6,
  },
  summaryBanner: {
    padding: 12,
  },
  errorBox: {
    padding: 10,
    borderWidth: 1,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    padding: 12,
  },
});
