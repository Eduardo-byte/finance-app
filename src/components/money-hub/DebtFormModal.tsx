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
import { X } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import {
  DebtOwnerScope,
  DebtRecord,
  DebtType,
  DebtsService,
  RepaymentStructure,
} from "../../services/debts/debts";
import { AccountRecord } from "../../services/accounts/accounts";
import {
  DEBT_OWNER_SCOPE_OPTIONS,
  DEBT_TYPE_OPTIONS,
  REPAYMENT_STRUCTURE_OPTIONS,
  defaultStructureForDebtType,
  validateAndBuildDebtPayload,
} from "../../utils/debtFormatting";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";
import { ChipOptionGroup } from "../ui/ChipOptionGroup";

interface DebtFormModalProps {
  visible: boolean;
  editingDebt: DebtRecord | null;
  defaultOwnerScope: DebtOwnerScope;
  accounts: AccountRecord[];
  onClose: () => void;
  onSaved: () => void;
}

export const DebtFormModal = ({
  visible,
  editingDebt,
  defaultOwnerScope,
  accounts,
  onClose,
  onSaved,
}: DebtFormModalProps) => {
  const { colors, spacing, radius } = useAppTheme();

  const [creditor, setCreditor] = useState("");
  const [debtType, setDebtType] = useState<DebtType>("credit_card");
  const [structure, setStructure] = useState<RepaymentStructure>("revolving");
  const [ownerScope, setOwnerScope] =
    useState<DebtOwnerScope>(defaultOwnerScope);
  const [outstandingText, setOutstandingText] = useState("");
  const [originalText, setOriginalText] = useState("");
  const [creditLimitText, setCreditLimitText] = useState("");
  const [aprText, setAprText] = useState("24.9");
  const [promoAprText, setPromoAprText] = useState("");
  const [promoExpiryDate, setPromoExpiryDate] = useState("");
  const [minPaymentText, setMinPaymentText] = useState("");
  const [agreedPaymentText, setAgreedPaymentText] = useState("");
  const [paymentDayText, setPaymentDayText] = useState("15");
  const [completionDate, setCompletionDate] = useState("");
  const [linkedAccountId, setLinkedAccountId] = useState<string>("");
  const [notes, setNotes] = useState("");

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isSubmittingRef = useRef(false);

  useEffect(() => {
    if (!visible) return;
    if (editingDebt) {
      setCreditor(editingDebt.creditor ?? "");
      setDebtType(editingDebt.debt_type);
      setStructure(editingDebt.repayment_structure);
      setOwnerScope(editingDebt.owner_scope);
      setOutstandingText(String(editingDebt.outstanding_balance ?? 0));
      setOriginalText(
        editingDebt.original_amount ? String(editingDebt.original_amount) : "",
      );
      setCreditLimitText(
        editingDebt.credit_limit != null
          ? String(editingDebt.credit_limit)
          : "",
      );
      setAprText(String(editingDebt.apr_percent ?? 0));
      setPromoAprText(
        editingDebt.promo_apr_percent != null
          ? String(editingDebt.promo_apr_percent)
          : "",
      );
      setPromoExpiryDate(editingDebt.promo_expiry_date ?? "");
      setMinPaymentText(
        editingDebt.min_monthly_payment
          ? String(editingDebt.min_monthly_payment)
          : "",
      );
      setAgreedPaymentText(
        editingDebt.agreed_monthly_payment
          ? String(editingDebt.agreed_monthly_payment)
          : "",
      );
      setPaymentDayText(
        editingDebt.payment_day != null ? String(editingDebt.payment_day) : "",
      );
      setCompletionDate(editingDebt.expected_completion_date ?? "");
      setLinkedAccountId(editingDebt.linked_account_id ?? "");
      setNotes(editingDebt.notes ?? "");
    } else {
      setCreditor("");
      setDebtType("credit_card");
      setStructure("revolving");
      setOwnerScope(defaultOwnerScope);
      setOutstandingText("");
      setOriginalText("");
      setCreditLimitText("");
      setAprText("24.9");
      setPromoAprText("");
      setPromoExpiryDate("");
      setMinPaymentText("");
      setAgreedPaymentText("");
      setPaymentDayText("15");
      setCompletionDate("");
      setLinkedAccountId("");
      setNotes("");
    }
    setErrorMessage(null);
    setIsSubmitting(false);
    isSubmittingRef.current = false;
  }, [visible, editingDebt, defaultOwnerScope]);

  const handleSelectDebtType = (nextType: DebtType) => {
    setDebtType(nextType);
    if (!editingDebt) {
      setStructure(defaultStructureForDebtType(nextType));
    }
  };

  const handleSave = async () => {
    if (isSubmittingRef.current) return;

    const { payload, error } = validateAndBuildDebtPayload({
      creditor,
      debtType,
      structure,
      ownerScope,
      outstandingText,
      originalText,
      creditLimitText,
      aprText,
      promoAprText,
      promoExpiryDate,
      minPaymentText,
      agreedPaymentText,
      paymentDayText,
      completionDate,
      linkedAccountId,
      notes,
    });

    if (error || !payload) {
      setErrorMessage(error ?? "Check the debt details and try again.");
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      if (editingDebt) {
        await DebtsService.update(editingDebt.id, payload);
      } else {
        await DebtsService.create(payload);
      }
      useFinanceRefreshStore.getState().triggerRefresh("debts");
      onSaved();
      onClose();
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't save this debt right now.";
      setErrorMessage(message);
    } finally {
      isSubmittingRef.current = false;
      setIsSubmitting(false);
    }
  };

  const accountOptions = [
    { value: "", label: "None" },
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
            <AppText variant="cardTitle" weight="bold">
              {editingDebt ? "Edit Debt" : "Add Debt"}
            </AppText>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close debt form"
            >
              <X size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={{ padding: spacing.md, paddingBottom: 32 }}
            keyboardShouldPersistTaps="handled"
          >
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

            <Input
              label="Creditor / Lender"
              placeholder="e.g. Barclaycard 0% Promo or Monzo Loan"
              value={creditor}
              onChangeText={setCreditor}
            />

            <ChipOptionGroup
              label="Debt Type"
              options={DEBT_TYPE_OPTIONS}
              selectedValue={debtType}
              onSelect={handleSelectDebtType}
            />

            <ChipOptionGroup
              label="Repayment Structure"
              options={REPAYMENT_STRUCTURE_OPTIONS}
              selectedValue={structure}
              onSelect={setStructure}
            />

            <ChipOptionGroup
              label="Ownership Scope"
              options={DEBT_OWNER_SCOPE_OPTIONS}
              selectedValue={ownerScope}
              onSelect={setOwnerScope}
            />

            <View style={[styles.twoCol, { marginTop: spacing.md }]}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Current Balance (£)"
                  placeholder="1850.00"
                  keyboardType="decimal-pad"
                  value={outstandingText}
                  onChangeText={setOutstandingText}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Original Amount (£)"
                  placeholder="Optional"
                  keyboardType="decimal-pad"
                  value={originalText}
                  onChangeText={setOriginalText}
                />
              </View>
            </View>

            <View style={[styles.twoCol, { marginTop: spacing.xs }]}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Standard APR (%)"
                  placeholder="24.9"
                  keyboardType="decimal-pad"
                  value={aprText}
                  onChangeText={setAprText}
                />
              </View>
              {structure === "revolving" ? (
                <View style={{ flex: 1 }}>
                  <Input
                    label="Credit Limit (£)"
                    placeholder="Optional"
                    keyboardType="decimal-pad"
                    value={creditLimitText}
                    onChangeText={setCreditLimitText}
                  />
                </View>
              ) : (
                <View style={{ flex: 1 }}>
                  <Input
                    label="End Date (YYYY-MM-DD)"
                    placeholder="2028-06-01"
                    value={completionDate}
                    onChangeText={setCompletionDate}
                  />
                </View>
              )}
            </View>

            <View style={[styles.twoCol, { marginTop: spacing.xs }]}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Promo APR (%)"
                  placeholder="0"
                  keyboardType="decimal-pad"
                  value={promoAprText}
                  onChangeText={setPromoAprText}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Promo Ends (YYYY-MM-DD)"
                  placeholder="2027-06-30"
                  value={promoExpiryDate}
                  onChangeText={setPromoExpiryDate}
                />
              </View>
            </View>

            <View style={[styles.twoCol, { marginTop: spacing.xs }]}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Min Payment (£/mo)"
                  placeholder="45.00"
                  keyboardType="decimal-pad"
                  value={minPaymentText}
                  onChangeText={setMinPaymentText}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Planned Payment (£/mo)"
                  placeholder="150.00"
                  keyboardType="decimal-pad"
                  value={agreedPaymentText}
                  onChangeText={setAgreedPaymentText}
                />
              </View>
            </View>

            <View style={{ marginTop: spacing.xs }}>
              <Input
                label="Payment Day of Month (1–31)"
                placeholder="15"
                keyboardType="number-pad"
                value={paymentDayText}
                onChangeText={setPaymentDayText}
              />
            </View>

            {accounts.length > 0 && (
              <ChipOptionGroup
                label="Linked Account (Optional)"
                options={accountOptions}
                selectedValue={linkedAccountId}
                onSelect={setLinkedAccountId}
              />
            )}

            <View style={{ marginTop: spacing.md }}>
              <Input
                label="Notes (Optional)"
                placeholder="e.g. 0% promo offer, aim to clear before expiry"
                value={notes}
                onChangeText={setNotes}
              />
            </View>

            <View style={{ marginTop: spacing.lg }}>
              <AppButton
                title={editingDebt ? "Save Changes" : "Save Debt"}
                onPress={() => void handleSave()}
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
    maxHeight: "90%",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
  },
  closeBtn: {
    padding: 6,
  },
  errorBox: {
    padding: 10,
    borderWidth: 1,
  },
  twoCol: {
    flexDirection: "row",
    gap: 10,
  },
});
