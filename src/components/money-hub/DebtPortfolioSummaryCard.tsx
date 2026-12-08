import React from "react";
import { View, StyleSheet } from "react-native";
import {
  AlertTriangle,
  CalendarCheck2,
  CreditCard,
  TrendingUp,
} from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { DebtPortfolioSummary } from "../../services/debts/debts";
import { formatGbp, formatMonthYearUtc, formatShortDateUtc } from "../../utils/formatters";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";

interface DebtPortfolioSummaryCardProps {
  summary: DebtPortfolioSummary | null;
}

export const DebtPortfolioSummaryCard = ({
  summary,
}: DebtPortfolioSummaryCardProps) => {
  const { colors, spacing, radius } = useAppTheme();

  const totalOutstanding = summary?.totalOutstanding ?? 0;
  const monthlyCommitments = summary?.monthlyDebtCommitments ?? 0;
  const revolvingOutstanding = summary?.revolvingOutstanding ?? 0;
  const fixedTermOutstanding = summary?.fixedTermOutstanding ?? 0;
  const estimatedInterest = summary?.totalEstimatedInterest ?? 0;
  const promoDeadlines = summary?.upcomingPromoDeadlines ?? [];
  const payoffMilestones = summary?.upcomingPayoffMilestones ?? [];

  return (
    <View style={{ marginBottom: spacing.md }}>
      <AppCard style={{ padding: spacing.md }}>
        <View style={styles.headerRow}>
          <View style={styles.titleWrap}>
            <CreditCard size={18} color={colors.primary} />
            <AppText
              variant="label"
              weight="bold"
              color="textSecondary"
              style={{ marginLeft: 8, textTransform: "uppercase" }}
            >
              {summary?.viewMode === "household"
                ? "Household Liabilities"
                : "Personal Liabilities"}
            </AppText>
          </View>
          <View
            style={[
              styles.countPill,
              {
                backgroundColor: colors.surfaceMuted,
                borderRadius: radius.full,
              },
            ]}
          >
            <AppText variant="caption" weight="semibold" color="textSecondary">
              {summary?.activeCount ?? 0} active · {summary?.paidOffCount ?? 0}{" "}
              paid off
            </AppText>
          </View>
        </View>

        <AppText
          variant="screenTitle"
          weight="bold"
          style={{ marginTop: spacing.xs }}
        >
          {formatGbp(totalOutstanding)}
        </AppText>
        <AppText variant="caption" color="textSecondary">
          Total outstanding balance across tracked debts
        </AppText>

        <View style={[styles.metricsGrid, { marginTop: spacing.md }]}>
          <View
            style={[
              styles.metricTile,
              {
                backgroundColor: colors.surfaceMuted,
                borderRadius: radius.md,
              },
            ]}
          >
            <AppText variant="caption" color="textSecondary">
              Monthly Commitments
            </AppText>
            <AppText variant="body" weight="bold" style={{ marginTop: 2 }}>
              {formatGbp(monthlyCommitments)}/mo
            </AppText>
          </View>

          <View
            style={[
              styles.metricTile,
              {
                backgroundColor: colors.surfaceMuted,
                borderRadius: radius.md,
              },
            ]}
          >
            <AppText variant="caption" color="textSecondary">
              Est. Interest Left
            </AppText>
            <AppText
              variant="body"
              weight="bold"
              color={estimatedInterest > 0 ? "warning" : "primary"}
              style={{ marginTop: 2 }}
            >
              {formatGbp(estimatedInterest)}
            </AppText>
          </View>
        </View>

        <View style={[styles.metricsGrid, { marginTop: spacing.xs }]}>
          <View
            style={[
              styles.metricTile,
              {
                backgroundColor: colors.surfaceMuted,
                borderRadius: radius.md,
              },
            ]}
          >
            <AppText variant="caption" color="textSecondary">
              Revolving Credit
            </AppText>
            <AppText variant="body" weight="semibold" style={{ marginTop: 2 }}>
              {formatGbp(revolvingOutstanding)}
            </AppText>
          </View>

          <View
            style={[
              styles.metricTile,
              {
                backgroundColor: colors.surfaceMuted,
                borderRadius: radius.md,
              },
            ]}
          >
            <AppText variant="caption" color="textSecondary">
              Fixed-Term &amp; Instalments
            </AppText>
            <AppText variant="body" weight="semibold" style={{ marginTop: 2 }}>
              {formatGbp(fixedTermOutstanding)}
            </AppText>
          </View>
        </View>
      </AppCard>

      {promoDeadlines.length > 0 && (
        <AppCard
          style={{
            padding: spacing.md,
            marginTop: spacing.sm,
            borderColor: colors.warning,
            borderWidth: 1,
          }}
        >
          <View style={styles.sectionTitleRow}>
            <AlertTriangle size={16} color={colors.warning} />
            <AppText
              variant="label"
              weight="bold"
              style={{ marginLeft: 6 }}
            >
              0% Promotional Deadlines Ahead
            </AppText>
          </View>
          {promoDeadlines.slice(0, 3).map((item) => (
            <View
              key={item.debtId}
              style={[
                styles.milestoneRow,
                {
                  borderTopColor: colors.border,
                  marginTop: spacing.xs,
                  paddingTop: spacing.xs,
                },
              ]}
            >
              <View style={{ flex: 1, paddingRight: 8 }}>
                <AppText variant="body" weight="semibold">
                  {item.creditor}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  Ends {formatShortDateUtc(item.promoExpiryDate)} (
                  {item.daysUntilPromoExpiry} days) ·{" "}
                  {item.willClearBeforePromoExpiry
                    ? "On track to clear"
                    : `${formatGbp(item.remainingBalanceAtPromoExpiry)} left at expiry`}
                </AppText>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <AppText
                  variant="caption"
                  weight="bold"
                  color={item.willClearBeforePromoExpiry ? "primary" : "danger"}
                >
                  {formatGbp(item.requiredMonthlyToClearPromo)}/mo
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  needed to clear
                </AppText>
              </View>
            </View>
          ))}
        </AppCard>
      )}

      {payoffMilestones.length > 0 && (
        <AppCard style={{ padding: spacing.md, marginTop: spacing.sm }}>
          <View style={styles.sectionTitleRow}>
            <CalendarCheck2 size={16} color={colors.primary} />
            <AppText variant="label" weight="bold" style={{ marginLeft: 6 }}>
              Upcoming Payoff Milestones
            </AppText>
          </View>
          {payoffMilestones.slice(0, 3).map((milestone) => (
            <View
              key={milestone.debtId}
              style={[
                styles.milestoneRow,
                {
                  borderTopColor: colors.border,
                  marginTop: spacing.xs,
                  paddingTop: spacing.xs,
                },
              ]}
            >
              <View style={{ flex: 1, paddingRight: 8 }}>
                <AppText variant="body" weight="semibold">
                  {milestone.creditor}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  Projected payoff{" "}
                  {formatMonthYearUtc(milestone.completionDate)} (
                  {milestone.remainingMonths}{" "}
                  {milestone.remainingMonths === 1 ? "month" : "months"})
                </AppText>
              </View>
              <View style={styles.recoveredBadge}>
                <TrendingUp size={13} color={colors.primary} />
                <AppText
                  variant="caption"
                  weight="bold"
                  color="primary"
                  style={{ marginLeft: 4 }}
                >
                  +{formatGbp(milestone.monthlyDisposableRecovered)}/mo
                </AppText>
              </View>
            </View>
          ))}
        </AppCard>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titleWrap: {
    flexDirection: "row",
    alignItems: "center",
  },
  countPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  metricsGrid: {
    flexDirection: "row",
    gap: 8,
  },
  metricTile: {
    flex: 1,
    padding: 10,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  milestoneRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
  },
  recoveredBadge: {
    flexDirection: "row",
    alignItems: "center",
  },
});
