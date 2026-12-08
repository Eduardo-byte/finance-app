import React from "react";
import {
  Modal,
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { AlertTriangle, Calendar, CreditCard, X } from "lucide-react-native";
import {
  ConvertibleScenarioAction,
  FinancialScenarioRecord,
} from "../../services/scenarios/scenarios";
import { formatGbp, formatShortDateUtc } from "../../utils/formatters";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";

interface ScenarioConvertDialogProps {
  visible: boolean;
  scenario: FinancialScenarioRecord | null;
  actions: ConvertibleScenarioAction[];
  isConverting: boolean;
  onCancel: () => void;
  onConfirm: (scenarioId: string) => Promise<void>;
}

export const ScenarioConvertDialog = ({
  visible,
  scenario,
  actions,
  isConverting,
  onCancel,
  onConfirm,
}: ScenarioConvertDialogProps) => {
  const { colors, spacing, radius } = useAppTheme();

  if (!scenario) return null;

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent={true}
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.dialog,
            {
              backgroundColor: colors.surface,
              borderRadius: radius.lg,
              borderColor: colors.border,
            },
          ]}
        >
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <AppText variant="cardTitle" weight="bold" style={{ flex: 1 }}>
              Convert to Planned Events?
            </AppText>
            <TouchableOpacity
              onPress={onCancel}
              style={styles.closeBtn}
              disabled={isConverting}
              accessibilityLabel="Cancel conversion"
            >
              <X size={20} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            contentContainerStyle={{
              padding: spacing.md,
              gap: spacing.sm + 2,
            }}
            showsVerticalScrollIndicator={false}
          >
            <View
              style={[
                styles.warningBox,
                {
                  backgroundColor: `${colors.warning}14`,
                  borderColor: `${colors.warning}45`,
                  borderRadius: radius.md,
                },
              ]}
            >
              <AlertTriangle size={18} color={colors.warning} />
              <AppText
                variant="caption"
                color="textPrimary"
                style={{ flex: 1, marginLeft: 8 }}
              >
                Confirming will write real entries from{" "}
                <AppText variant="caption" weight="bold">
                  {scenario.name}
                </AppText>{" "}
                into your Financial Calendar or Debts and mark this scenario as
                converted so it cannot be duplicated.
              </AppText>
            </View>

            <View style={{ gap: 8 }}>
              <AppText variant="label" weight="bold" color="textSecondary">
                ITEMS TO BE CREATED ({actions.length})
              </AppText>

              {actions.map((action, idx) => {
                if (action.kind === "planned_event") {
                  const amountMajor = action.amount_minor / 100;
                  return (
                    <View
                      key={`evt-${idx}`}
                      style={[
                        styles.actionRow,
                        {
                          backgroundColor: colors.surfaceMuted,
                          borderRadius: radius.sm,
                        },
                      ]}
                    >
                      <Calendar size={16} color={colors.primary} />
                      <View style={{ flex: 1, marginHorizontal: 10 }}>
                        <AppText
                          variant="caption"
                          weight="semibold"
                          color="textPrimary"
                        >
                          {action.title}
                        </AppText>
                        <AppText variant="label" color="textSecondary">
                          Planned Event · Due {formatShortDateUtc(action.due_date)}
                        </AppText>
                      </View>
                      <AppText
                        variant="caption"
                        weight="bold"
                        color={
                          action.direction === "inflow" ? "success" : "danger"
                        }
                      >
                        {action.direction === "inflow" ? "+" : "-"}
                        {formatGbp(amountMajor)}
                      </AppText>
                    </View>
                  );
                }

                const principalMajor = action.original_amount_minor / 100;
                const monthlyMajor = action.agreed_monthly_payment_minor / 100;
                return (
                  <View
                    key={`debt-${idx}`}
                    style={[
                      styles.actionRow,
                      {
                        backgroundColor: colors.surfaceMuted,
                        borderRadius: radius.sm,
                      },
                    ]}
                  >
                    <CreditCard size={16} color={colors.warning} />
                    <View style={{ flex: 1, marginHorizontal: 10 }}>
                      <AppText
                        variant="caption"
                        weight="semibold"
                        color="textPrimary"
                      >
                        {action.creditor}
                      </AppText>
                      <AppText variant="label" color="textSecondary">
                        New Debt · {formatGbp(monthlyMajor)}/mo ·{" "}
                        {(action.apr_bps / 100).toFixed(2)}% APR
                      </AppText>
                    </View>
                    <AppText variant="caption" weight="bold" color="textPrimary">
                      {formatGbp(principalMajor)}
                    </AppText>
                  </View>
                );
              })}
            </View>

            <View style={styles.buttonRow}>
              <AppButton
                title="Cancel"
                variant="secondary"
                disabled={isConverting}
                onPress={onCancel}
                style={{ flex: 1 }}
              />
              <AppButton
                title="Confirm & Convert"
                variant="primary"
                isLoading={isConverting}
                onPress={() => onConfirm(scenario.id)}
                style={{ flex: 1 }}
              />
            </View>
          </ScrollView>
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
    paddingHorizontal: 16,
  },
  dialog: {
    maxHeight: "82%",
    borderWidth: 1,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  closeBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  warningBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    borderWidth: 1,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
  },
  buttonRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
});
