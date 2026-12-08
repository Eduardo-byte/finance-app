import React from "react";
import { View, StyleSheet } from "react-native";
import {
  Activity,
  Repeat,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react-native";
import { AnalyticsV2Response } from "../../services/analytics/analytics";
import {
  formatSpendVsAverageCopy,
  getRecurringDirectionMeta,
} from "../../utils/analyticsFormatting";
import { formatGbp } from "../../utils/formatters";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AmountText } from "../ui/AmountText";
import { StatCard } from "../ui/StatCard";

interface AnalyticsCashFlowCardProps {
  data: AnalyticsV2Response;
}

export const AnalyticsCashFlowCard = ({ data }: AnalyticsCashFlowCardProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const { cashFlowSummary, netFinancialPosition, recurringTrend } = data;

  const spendTrendCopy = formatSpendVsAverageCopy(
    cashFlowSummary.spendVsAverageDelta,
    cashFlowSummary.spendVsAveragePercent,
    cashFlowSummary.averageMonthlySpend,
  );
  const recurringMeta = getRecurringDirectionMeta(recurringTrend.direction);
  const recurringToneColor = colors[recurringMeta.tone];

  const isSpendingHigher = cashFlowSummary.spendVsAverageDelta > 1;
  const isSpendingLower = cashFlowSummary.spendVsAverageDelta < -1;

  return (
    <View style={{ gap: spacing.sm }}>
      <View style={styles.statsGrid}>
        <StatCard
          label="Income"
          value={cashFlowSummary.totalIncome}
          type="income"
          style={{ marginHorizontal: 0 }}
        />
        <StatCard
          label="Spending"
          value={cashFlowSummary.totalExpense}
          type="expense"
          style={{ marginHorizontal: 0 }}
        />
      </View>

      <AppCard variant="elevated" style={styles.card}>
        <View style={styles.netRow}>
          <View style={{ flex: 1 }}>
            <AppText
              variant="label"
              weight="bold"
              color="textSecondary"
              style={styles.upperLabel}
            >
              Net Cash Flow
            </AppText>
            <AmountText
              value={cashFlowSummary.netCashFlow}
              type={cashFlowSummary.netCashFlow >= 0 ? "positive" : "negative"}
              variant="sectionTitle"
              weight="bold"
              style={{ marginTop: 2 }}
            />
            <AppText
              variant="caption"
              color="textSecondary"
              style={{ marginTop: 2 }}
            >
              Income minus spending and debt repayments
            </AppText>
          </View>
        </View>

        <View
          style={[
            styles.metricPairRow,
            {
              borderTopColor: colors.border,
              marginTop: spacing.sm + 4,
              paddingTop: spacing.sm + 4,
            },
          ]}
        >
          <View
            style={[
              styles.metricTile,
              {
                backgroundColor: colors.surfaceMuted,
                borderRadius: radius.sm,
              },
            ]}
          >
            <AppText variant="label" color="textSecondary" weight="semibold">
              Monthly Debt Repayments
            </AppText>
            <AppText
              variant="cardTitle"
              weight="bold"
              color={
                cashFlowSummary.monthlyDebtRepayments > 0
                  ? "textPrimary"
                  : "textSecondary"
              }
              style={{ marginTop: 4 }}
            >
              {formatGbp(cashFlowSummary.monthlyDebtRepayments)}
            </AppText>
            <AppText variant="label" color="textSecondary" style={{ marginTop: 2 }}>
              Paid toward debts this period
            </AppText>
          </View>

          <View
            style={[
              styles.metricTile,
              {
                backgroundColor: colors.surfaceMuted,
                borderRadius: radius.sm,
              },
            ]}
          >
            <AppText variant="label" color="textSecondary" weight="semibold">
              Actual Net Savings
            </AppText>
            <AppText
              variant="cardTitle"
              weight="bold"
              color={
                cashFlowSummary.actualNetSavings > 0
                  ? "success"
                  : cashFlowSummary.actualNetSavings < 0
                    ? "danger"
                    : "textPrimary"
              }
              style={{ marginTop: 4 }}
            >
              {formatGbp(cashFlowSummary.actualNetSavings, {
                showSign: cashFlowSummary.actualNetSavings > 0,
              })}
            </AppText>
            <AppText variant="label" color="textSecondary" style={{ marginTop: 2 }}>
              {cashFlowSummary.plannedMonthlySavings > 0
                ? `Target ${formatGbp(cashFlowSummary.plannedMonthlySavings)}/mo`
                : "No monthly savings target set"}
            </AppText>
          </View>
        </View>

        <View
          style={[
            styles.trendBlock,
            {
              borderTopColor: colors.border,
              marginTop: spacing.sm + 4,
              paddingTop: spacing.sm + 4,
            },
          ]}
        >
          <View style={styles.trendRow}>
            {isSpendingHigher ? (
              <TrendingUp size={16} color={colors.warning} />
            ) : isSpendingLower ? (
              <TrendingDown size={16} color={colors.success} />
            ) : (
              <Activity size={16} color={colors.primary} />
            )}
            <AppText
              variant="caption"
              color="textPrimary"
              style={{ flex: 1, marginLeft: spacing.xs + 2 }}
            >
              {spendTrendCopy}
            </AppText>
          </View>

          <View style={[styles.recurringRow, { marginTop: spacing.sm }]}>
            <View style={styles.recurringLeft}>
              <Repeat size={15} color={colors.textSecondary} />
              <View style={{ flex: 1, marginLeft: spacing.xs + 2 }}>
                <AppText variant="caption" weight="semibold" color="textPrimary">
                  Recurring spend: {formatGbp(recurringTrend.currentRecurring)}
                </AppText>
                <AppText variant="label" color="textSecondary">
                  Active baseline{" "}
                  {formatGbp(recurringTrend.activeRecurringMonthlyBaseline)}/mo
                  {recurringTrend.previousAverageRecurring > 0
                    ? ` · Trailing avg ${formatGbp(recurringTrend.previousAverageRecurring)}`
                    : ""}
                </AppText>
              </View>
            </View>
            <View
              style={[
                styles.directionBadge,
                {
                  backgroundColor: `${recurringToneColor}18`,
                  borderColor: `${recurringToneColor}45`,
                  borderRadius: radius.full,
                },
              ]}
            >
              <AppText
                variant="label"
                weight="bold"
                color={recurringMeta.tone}
              >
                {recurringMeta.label}
              </AppText>
            </View>
          </View>
        </View>
      </AppCard>

      <AppCard variant="elevated" style={styles.card}>
        <View style={styles.positionHeader}>
          <Wallet size={17} color={colors.primary} />
          <AppText
            variant="cardTitle"
            weight="bold"
            style={{ marginLeft: spacing.xs + 2 }}
          >
            Net Financial Position
          </AppText>
        </View>
        <View style={styles.positionGrid}>
          <View
            style={[
              styles.positionCell,
              { backgroundColor: colors.surfaceMuted, borderRadius: radius.sm },
            ]}
          >
            <AppText variant="label" color="textSecondary">
              Spendable
            </AppText>
            <AppText
              variant="caption"
              weight="bold"
              color={
                netFinancialPosition.liquidSpendable < 0
                  ? "danger"
                  : "textPrimary"
              }
              style={{ marginTop: 2 }}
            >
              {formatGbp(netFinancialPosition.liquidSpendable)}
            </AppText>
          </View>

          <View
            style={[
              styles.positionCell,
              { backgroundColor: colors.surfaceMuted, borderRadius: radius.sm },
            ]}
          >
            <AppText variant="label" color="textSecondary">
              Savings
            </AppText>
            <AppText
              variant="caption"
              weight="bold"
              color="success"
              style={{ marginTop: 2 }}
            >
              {formatGbp(netFinancialPosition.totalSavings)}
            </AppText>
          </View>

          <View
            style={[
              styles.positionCell,
              { backgroundColor: colors.surfaceMuted, borderRadius: radius.sm },
            ]}
          >
            <AppText variant="label" color="textSecondary">
              Debt
            </AppText>
            <AppText
              variant="caption"
              weight="bold"
              color={
                netFinancialPosition.totalDebt > 0 ? "danger" : "textPrimary"
              }
              style={{ marginTop: 2 }}
            >
              {formatGbp(netFinancialPosition.totalDebt)}
            </AppText>
          </View>

          <View
            style={[
              styles.positionCell,
              { backgroundColor: colors.surfaceMuted, borderRadius: radius.sm },
            ]}
          >
            <AppText variant="label" color="textSecondary">
              Net Position
            </AppText>
            <AppText
              variant="caption"
              weight="bold"
              color={
                netFinancialPosition.netPosition >= 0 ? "success" : "danger"
              }
              style={{ marginTop: 2 }}
            >
              {formatGbp(netFinancialPosition.netPosition)}
            </AppText>
          </View>
        </View>
      </AppCard>
    </View>
  );
};

const styles = StyleSheet.create({
  statsGrid: {
    flexDirection: "row",
    gap: 10,
  },
  card: {
    marginVertical: 0,
  },
  netRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  upperLabel: {
    textTransform: "uppercase",
  },
  metricPairRow: {
    flexDirection: "row",
    gap: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  metricTile: {
    flex: 1,
    padding: 10,
  },
  trendBlock: {
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  trendRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  recurringRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  recurringLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  directionBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
  },
  positionHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  positionGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  positionCell: {
    width: "48%",
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
});
