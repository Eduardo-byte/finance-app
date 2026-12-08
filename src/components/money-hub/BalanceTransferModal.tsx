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
import { ArrowLeftRight, X } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import {
  BalanceTransferSimulationResult,
  DebtRecord,
  DebtsService,
} from "../../services/debts/debts";
import {
  PROMO_TERM_PRESETS,
  parseOptionalMoneyInput,
} from "../../utils/debtFormatting";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";
import { ChipOptionGroup } from "../ui/ChipOptionGroup";
import { BalanceTransferResultsCard } from "./BalanceTransferResultsCard";

interface BalanceTransferModalProps {
  visible: boolean;
  debts: DebtRecord[];
  initialDebt: DebtRecord | null;
  onClose: () => void;
}

export const BalanceTransferModal = ({
  visible,
  debts,
  initialDebt,
  onClose,
}: BalanceTransferModalProps) => {
  const { colors, spacing, radius } = useAppTheme();

  const [selectedDebtId, setSelectedDebtId] = useState<string>("");
  const [balanceText, setBalanceText] = useState("1800");
  const [currentAprText, setCurrentAprText] = useState("24.9");
  const [currentPaymentText, setCurrentPaymentText] = useState("100");
  const [transferFeeText, setTransferFeeText] = useState("2.9");
  const [promoMonthsText, setPromoMonthsText] = useState("18");
  const [postPromoAprText, setPostPromoAprText] = useState("24.9");
  const [plannedPaymentText, setPlannedPaymentText] = useState("");

  const [result, setResult] = useState<BalanceTransferSimulationResult | null>(
    null,
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const isSimulatingRef = useRef(false);

  const applyDebtSelection = (debt: DebtRecord | null) => {
    if (!debt) {
      setSelectedDebtId("");
      return;
    }
    setSelectedDebtId(debt.id);
    setBalanceText(String(debt.outstanding_balance ?? 0));
    setCurrentAprText(String(debt.apr_percent ?? 24.9));
    setCurrentPaymentText(String(debt.metrics.effectiveMonthlyPayment || 100));
    setPlannedPaymentText("");
  };

  useEffect(() => {
    if (!visible) return;
    const starter = initialDebt ?? debts[0] ?? null;
    if (starter) {
      applyDebtSelection(starter);
    } else {
      setSelectedDebtId("");
      setBalanceText("1800");
      setCurrentAprText("24.9");
      setCurrentPaymentText("100");
      setPlannedPaymentText("");
    }
    setTransferFeeText("2.9");
    setPromoMonthsText("18");
    setPostPromoAprText("24.9");
    setResult(null);
    setErrorMessage(null);
    setIsSimulating(false);
    isSimulatingRef.current = false;
  }, [visible, initialDebt, debts]);

  const handleSelectDebtChip = (id: string) => {
    const match = debts.find((item) => item.id === id) ?? null;
    applyDebtSelection(match);
    setResult(null);
  };

  const handleRunSimulation = async () => {
    if (isSimulatingRef.current) return;

    const balance = parseOptionalMoneyInput(balanceText);
    const feePercent = parseOptionalMoneyInput(transferFeeText);
    const promoMonths = Number(promoMonthsText.trim());
    const currentApr = parseOptionalMoneyInput(currentAprText);
    const currentPayment = parseOptionalMoneyInput(currentPaymentText);
    const postPromoApr = parseOptionalMoneyInput(postPromoAprText);
    const plannedPayment = parseOptionalMoneyInput(plannedPaymentText);

    if (!selectedDebtId && (balance === null || !Number.isFinite(balance) || balance <= 0)) {
      setErrorMessage("Enter a positive balance in GBP to simulate.");
      return;
    }
    if (feePercent === null || !Number.isFinite(feePercent) || feePercent < 0 || feePercent > 25) {
      setErrorMessage("Enter a valid transfer fee percentage (e.g. 2.9).");
      return;
    }
    if (!Number.isInteger(promoMonths) || promoMonths < 1 || promoMonths > 60) {
      setErrorMessage("Enter a promotional term between 1 and 60 months.");
      return;
    }
    if (
      plannedPayment !== null &&
      (!Number.isFinite(plannedPayment) || plannedPayment < 0)
    ) {
      setErrorMessage("Planned monthly payment must be a valid GBP amount.");
      return;
    }

    isSimulatingRef.current = true;
    setIsSimulating(true);
    setErrorMessage(null);

    try {
      const simulation = await DebtsService.simulateBalanceTransfer({
        debt_id: selectedDebtId || null,
        outstanding_balance:
          !selectedDebtId && balance !== null ? Number(balance.toFixed(2)) : undefined,
        current_apr_percent:
          !selectedDebtId && currentApr !== null ? currentApr : undefined,
        current_monthly_payment:
          !selectedDebtId && currentPayment !== null ? currentPayment : undefined,
        transfer_fee_percent: feePercent,
        new_promo_apr_percent: 0,
        new_promo_months: promoMonths,
        post_promo_apr_percent: postPromoApr ?? 24.9,
        planned_monthly_payment:
          plannedPayment !== null && plannedPayment > 0
            ? Number(plannedPayment.toFixed(2))
            : null,
      });
      setResult(simulation);
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't run the balance transfer simulation right now.";
      setErrorMessage(message);
    } finally {
      isSimulatingRef.current = false;
      setIsSimulating(false);
    }
  };

  const debtChipOptions = [
    ...debts.map((debt) => ({ value: debt.id, label: debt.creditor })),
    { value: "", label: "Custom Balance" },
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
              <ArrowLeftRight size={18} color={colors.primary} />
              <AppText variant="cardTitle" weight="bold" style={{ marginLeft: 8 }}>
                0% Balance Transfer Simulator
              </AppText>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Close balance transfer simulator"
            >
              <X size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={{ padding: spacing.md, paddingBottom: 36 }}
            keyboardShouldPersistTaps="handled"
          >
            <AppText variant="caption" color="textSecondary">
              Compare a 0% balance transfer offer against keeping your current
              path, using savings, or paying faster from income. Simulations
              never change your real accounts.
            </AppText>

            {errorMessage && (
              <View
                style={[
                  styles.errorBox,
                  {
                    borderColor: colors.danger,
                    backgroundColor: colors.surfaceMuted,
                    borderRadius: radius.md,
                    marginTop: spacing.md,
                  },
                ]}
              >
                <AppText variant="caption" weight="semibold" color="danger">
                  {errorMessage}
                </AppText>
              </View>
            )}

            <ChipOptionGroup
              label="Debt to Simulate"
              options={debtChipOptions}
              selectedValue={selectedDebtId}
              onSelect={handleSelectDebtChip}
            />

            {!selectedDebtId && (
              <View style={[styles.twoCol, { marginTop: spacing.md }]}>
                <View style={{ flex: 1 }}>
                  <Input
                    label="Balance (£)"
                    keyboardType="decimal-pad"
                    value={balanceText}
                    onChangeText={setBalanceText}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Input
                    label="Current APR (%)"
                    keyboardType="decimal-pad"
                    value={currentAprText}
                    onChangeText={setCurrentAprText}
                  />
                </View>
              </View>
            )}

            <View style={[styles.twoCol, { marginTop: spacing.md }]}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Transfer Fee (%)"
                  placeholder="2.9"
                  keyboardType="decimal-pad"
                  value={transferFeeText}
                  onChangeText={setTransferFeeText}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="0% Term (Months)"
                  placeholder="18"
                  keyboardType="number-pad"
                  value={promoMonthsText}
                  onChangeText={setPromoMonthsText}
                />
              </View>
            </View>

            <View style={[styles.presetRow, { marginTop: spacing.xs }]}>
              {PROMO_TERM_PRESETS.map((months) => {
                const active = promoMonthsText === months;
                return (
                  <TouchableOpacity
                    key={months}
                    onPress={() => setPromoMonthsText(months)}
                    style={[
                      styles.presetChip,
                      {
                        borderRadius: radius.full,
                        borderColor: active ? colors.primary : colors.border,
                        backgroundColor: active
                          ? colors.primary
                          : colors.surfaceMuted,
                      },
                    ]}
                  >
                    <AppText
                      variant="caption"
                      weight="semibold"
                      color={active ? "white" : "textSecondary"}
                    >
                      {months}m 0%
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={[styles.twoCol, { marginTop: spacing.md }]}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Post-Promo APR (%)"
                  placeholder="24.9"
                  keyboardType="decimal-pad"
                  value={postPromoAprText}
                  onChangeText={setPostPromoAprText}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Planned Payment (£/mo)"
                  placeholder="Auto required"
                  keyboardType="decimal-pad"
                  value={plannedPaymentText}
                  onChangeText={setPlannedPaymentText}
                />
              </View>
            </View>

            <View style={{ marginTop: spacing.md }}>
              <AppButton
                title="Run 0% Transfer Comparison"
                onPress={() => void handleRunSimulation()}
                isLoading={isSimulating}
              />
            </View>

            {result && <BalanceTransferResultsCard result={result} />}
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
    maxHeight: "92%",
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
  errorBox: {
    padding: 10,
    borderWidth: 1,
  },
  twoCol: {
    flexDirection: "row",
    gap: 10,
  },
  presetRow: {
    flexDirection: "row",
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderWidth: 1,
  },
});
