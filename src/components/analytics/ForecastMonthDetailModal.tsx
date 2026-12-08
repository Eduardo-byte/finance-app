import React from "react";
import {
  Modal,
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  X,
} from "lucide-react-native";
import { ForecastMonthPoint } from "../../services/forecast/forecast";
import {
  formatForecastMonthKey,
  getMilestoneMeta,
} from "../../utils/forecastFormatting";
import { formatGbp, formatShortDateUtc } from "../../utils/formatters";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";

interface ForecastMonthDetailModalProps {
  month: ForecastMonthPoint | null;
  minimumSafeBuffer: number;
  onClose: () => void;
}

export const ForecastMonthDetailModal = ({
  month,
  minimumSafeBuffer,
  onClose,
}: ForecastMonthDetailModalProps) => {
  const { colors, spacing, radius } = useAppTheme();

  if (!month) return null;

  const monthHeading = formatForecastMonthKey(month.month);

  return (
    <Modal
      visible={Boolean(month)}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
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
              styles.sheetHeader,
              { borderBottomColor: colors.border },
            ]}
          >
            <View style={{ flex: 1 }}>
              <AppText variant="sectionTitle" weight="bold">
                {monthHeading} Breakdown
              </AppText>
              <AppText variant="label" color="textSecondary" style={{ marginTop: 2 }}>
                {formatShortDateUtc(month.startDate)} –{" "}
                {formatShortDateUtc(month.endDate)}
                {month.isPartialMonth ? " · Partial current month" : ""}
              </AppText>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeButton}
              accessibilityLabel="Close month breakdown"
              activeOpacity={0.75}
            >
              <X size={22} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollArea}
            contentContainerStyle={{
              padding: spacing.md,
              paddingBottom: spacing.xl,
              gap: spacing.sm + 4,
            }}
            showsVerticalScrollIndicator={false}
          >
            {/* Status Alert Banner */}
            {month.hasCashShortage ? (
              <View
                style={[
                  styles.statusBox,
                  {
                    backgroundColor: `${colors.danger}14`,
                    borderColor: `${colors.danger}45`,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <AlertTriangle size={18} color={colors.danger} />
                <View style={{ flex: 1, marginLeft: spacing.sm }}>
                  <AppText variant="caption" weight="bold" color="danger">
                    Potential cash shortage ({formatGbp(month.lowestDailyBalance)})
                  </AppText>
                  <AppText variant="label" color="textSecondary" style={{ marginTop: 2 }}>
                    Lowest projected balance hits on{" "}
                    {formatShortDateUtc(month.lowestDailyBalanceDate)}.
                  </AppText>
                </View>
              </View>
            ) : month.belowSafeBuffer ? (
              <View
                style={[
                  styles.statusBox,
                  {
                    backgroundColor: `${colors.warning}14`,
                    borderColor: `${colors.warning}45`,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <AlertTriangle size={18} color={colors.warning} />
                <View style={{ flex: 1, marginLeft: spacing.sm }}>
                  <AppText variant="caption" weight="bold" color="warning">
                    Dips below your {formatGbp(minimumSafeBuffer)} safe buffer
                  </AppText>
                  <AppText variant="label" color="textSecondary" style={{ marginTop: 2 }}>
                    Lowest projected day is {formatGbp(month.lowestDailyBalance)}{" "}
                    on {formatShortDateUtc(month.lowestDailyBalanceDate)}.
                  </AppText>
                </View>
              </View>
            ) : (
              <View
                style={[
                  styles.statusBox,
                  {
                    backgroundColor: `${colors.success}12`,
                    borderColor: `${colors.success}40`,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <CheckCircle2 size={18} color={colors.success} />
                <View style={{ flex: 1, marginLeft: spacing.sm }}>
                  <AppText variant="caption" weight="bold" color="success">
                    Stays above your safe buffer all month
                  </AppText>
                  <AppText variant="label" color="textSecondary" style={{ marginTop: 2 }}>
                    Lowest daily balance is {formatGbp(month.lowestDailyBalance)}{" "}
                    on {formatShortDateUtc(month.lowestDailyBalanceDate)}.
                  </AppText>
                </View>
              </View>
            )}

            {month.temporaryBudgetPlanApplied ? (
              <View
                style={[
                  styles.holidayChip,
                  {
                    backgroundColor: `${colors.primary}14`,
                    borderRadius: radius.sm,
                  },
                ]}
              >
                <Calendar size={15} color={colors.primary} />
                <AppText
                  variant="label"
                  weight="semibold"
                  color="primary"
                  style={{ marginLeft: 6 }}
                >
                  Temporary budget applied: {month.temporaryBudgetPlanApplied}
                </AppText>
              </View>
            ) : null}

            {/* Closing Snapshot Tiles */}
            <View style={styles.snapshotGrid}>
              <View
                style={[
                  styles.snapshotTile,
                  { backgroundColor: colors.surfaceMuted, borderRadius: radius.sm },
                ]}
              >
                <AppText variant="label" color="textSecondary">
                  Closing Balance
                </AppText>
                <AppText
                  variant="caption"
                  weight="bold"
                  color={
                    month.closingSpendableBalance < 0 ? "danger" : "textPrimary"
                  }
                  style={{ marginTop: 2 }}
                >
                  {formatGbp(month.closingSpendableBalance)}
                </AppText>
              </View>

              <View
                style={[
                  styles.snapshotTile,
                  { backgroundColor: colors.surfaceMuted, borderRadius: radius.sm },
                ]}
              >
                <AppText variant="label" color="textSecondary">
                  Closing Savings
                </AppText>
                <AppText variant="caption" weight="bold" color="success" style={{ marginTop: 2 }}>
                  {formatGbp(month.closingSavingsBalance)}
                </AppText>
              </View>

              <View
                style={[
                  styles.snapshotTile,
                  { backgroundColor: colors.surfaceMuted, borderRadius: radius.sm },
                ]}
              >
                <AppText variant="label" color="textSecondary">
                  Closing Debt
                </AppText>
                <AppText
                  variant="caption"
                  weight="bold"
                  color={month.closingDebtBalance > 0 ? "danger" : "success"}
                  style={{ marginTop: 2 }}
                >
                  {formatGbp(month.closingDebtBalance)}
                </AppText>
              </View>

              <View
                style={[
                  styles.snapshotTile,
                  { backgroundColor: colors.surfaceMuted, borderRadius: radius.sm },
                ]}
              >
                <AppText variant="label" color="textSecondary">
                  Net Worth
                </AppText>
                <AppText
                  variant="caption"
                  weight="bold"
                  color={month.netFinancialPosition >= 0 ? "success" : "danger"}
                  style={{ marginTop: 2 }}
                >
                  {formatGbp(month.netFinancialPosition)}
                </AppText>
              </View>
            </View>

            {/* Step-by-step Mathematical Derivation */}
            <View>
              <AppText variant="cardTitle" weight="bold" style={{ marginBottom: 8 }}>
                How this month is calculated
              </AppText>
              <View
                style={[
                  styles.derivationList,
                  {
                    borderColor: colors.border,
                    borderRadius: radius.md,
                  },
                ]}
              >
                {month.derivation.map((line) => {
                  const isSummary = line.category === "summary";
                  const amountColor =
                    line.sign === "+"
                      ? "success"
                      : line.sign === "-"
                        ? "danger"
                        : "textPrimary";
                  const prefix =
                    line.sign === "+"
                      ? "+"
                      : line.sign === "-"
                        ? "-"
                        : "";

                  return (
                    <View
                      key={line.key}
                      style={[
                        styles.derivationRow,
                        {
                          borderBottomColor: colors.border,
                          backgroundColor: isSummary
                            ? colors.surfaceMuted
                            : "transparent",
                        },
                      ]}
                    >
                      <View style={{ flex: 1, paddingRight: 8 }}>
                        <AppText
                          variant="caption"
                          weight={isSummary ? "bold" : "semibold"}
                          color="textPrimary"
                        >
                          {line.label}
                        </AppText>
                        {line.detail ? (
                          <AppText variant="label" color="textSecondary">
                            {line.detail}
                          </AppText>
                        ) : null}
                      </View>
                      <AppText
                        variant="caption"
                        weight="bold"
                        color={amountColor}
                      >
                        {prefix}
                        {formatGbp(Math.abs(line.amount))}
                      </AppText>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Month Milestones */}
            {month.milestones.length > 0 ? (
              <View style={{ gap: 8 }}>
                <AppText variant="cardTitle" weight="bold">
                  Events in {monthHeading}
                </AppText>
                {month.milestones.map((item, idx) => {
                  const meta = getMilestoneMeta(item.type);
                  const toneColor = colors[meta.tone];
                  return (
                    <View
                      key={`${item.type}-${item.date}-${idx}`}
                      style={[
                        styles.milestoneItem,
                        {
                          backgroundColor: `${toneColor}10`,
                          borderColor: `${toneColor}40`,
                          borderRadius: radius.sm,
                        },
                      ]}
                    >
                      <AppText
                        variant="label"
                        weight="bold"
                        color={meta.tone}
                      >
                        {meta.label} · {formatShortDateUtc(item.date)}
                      </AppText>
                      <AppText
                        variant="caption"
                        weight="semibold"
                        color="textPrimary"
                        style={{ marginTop: 2 }}
                      >
                        {item.title}
                      </AppText>
                      <AppText
                        variant="label"
                        color="textSecondary"
                        style={{ marginTop: 2 }}
                      >
                        {item.detail}
                      </AppText>
                    </View>
                  );
                })}
              </View>
            ) : null}

            <AppButton title="Done" variant="primary" onPress={onClose} />
          </ScrollView>
        </View>
      </View>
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
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  closeButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollArea: {
    width: "100%",
  },
  statusBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    borderWidth: 1,
  },
  holidayChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  snapshotGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  snapshotTile: {
    width: "48%",
    padding: 10,
  },
  derivationList: {
    borderWidth: 1,
    overflow: "hidden",
  },
  derivationRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  milestoneItem: {
    padding: 10,
    borderWidth: 1,
  },
});
