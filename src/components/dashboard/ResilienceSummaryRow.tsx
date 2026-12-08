import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import {
  CreditCard,
  Shield,
  Flag,
  AlertCircle,
  ChevronRight,
} from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppBadge } from "../ui/AppBadge";
import {
  DashboardDebtSummary,
  DashboardSavingsResilienceSummary,
} from "../../services/dashboard/dashboard";
import { formatGbp, formatMonthYearUtc } from "../../utils/formatters";

interface ResilienceSummaryRowProps {
  debtSummary?: DashboardDebtSummary;
  emergencyFundMonths: number | null;
  savingsResilienceSummary?: DashboardSavingsResilienceSummary | null;
  upcomingBillsCount: number;
  onPressMoneyHub?: () => void;
}

export const ResilienceSummaryRow = ({
  debtSummary,
  emergencyFundMonths,
  savingsResilienceSummary,
  upcomingBillsCount,
  onPressMoneyHub,
}: ResilienceSummaryRowProps) => {
  const { colors, spacing } = useAppTheme();

  const totalDebt = debtSummary?.totalOutstanding ?? 0;
  const activeDebtCount = debtSummary?.activeCount ?? 0;
  const monthlyDebt = debtSummary?.monthlyDebtCommitments ?? 0;

  const promoDeadline = debtSummary?.upcomingPromoDeadlines?.[0] ?? null;
  const payoffMilestone = debtSummary?.upcomingPayoffMilestones?.[0] ?? null;

  const emergencyLabel =
    emergencyFundMonths !== null && Number.isFinite(emergencyFundMonths)
      ? `${emergencyFundMonths.toFixed(1)} mo`
      : "Not set";

  const emergencyColor =
    emergencyFundMonths === null
      ? "textSecondary"
      : emergencyFundMonths >= 3
        ? "success"
        : emergencyFundMonths >= 1
          ? "warning"
          : "danger";

  const protectedSavings = savingsResilienceSummary?.protectedSavings ?? 0;

  return (
    <View style={[styles.section, { marginTop: spacing.md }]}>
      <View style={styles.sectionHeader}>
        <AppText variant="sectionTitle" weight="bold">
          Financial Resilience
        </AppText>
        {onPressMoneyHub ? (
          <TouchableOpacity
            style={styles.linkButton}
            onPress={onPressMoneyHub}
            activeOpacity={0.7}
          >
            <AppText variant="caption" weight="semibold" color="primary">
              Money Hub
            </AppText>
            <ChevronRight size={14} color={colors.primary} />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.twoColRow}>
        {/* Active Debt Tile */}
        <AppCard variant="elevated" style={styles.halfCard}>
          <View style={styles.tileHeader}>
            <CreditCard size={16} color={colors.warning} />
            <AppText
              variant="label"
              weight="bold"
              color="textSecondary"
              style={styles.tileEyebrow}
            >
              Active Debt
            </AppText>
          </View>
          <AppText
            variant="sectionTitle"
            weight="bold"
            color={totalDebt > 0 ? "textPrimary" : "success"}
            numberOfLines={1}
          >
            {totalDebt > 0 ? formatGbp(totalDebt) : "£0.00"}
          </AppText>
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: 4 }}
            numberOfLines={2}
          >
            {activeDebtCount > 0
              ? `${activeDebtCount} active • ${formatGbp(monthlyDebt)}/mo`
              : "You have no active debts"}
          </AppText>
        </AppCard>

        {/* Emergency Fund Coverage Tile */}
        <AppCard variant="elevated" style={styles.halfCard}>
          <View style={styles.tileHeader}>
            <Shield size={16} color={colors.primary} />
            <AppText
              variant="label"
              weight="bold"
              color="textSecondary"
              style={styles.tileEyebrow}
            >
              Emergency Fund
            </AppText>
          </View>
          <AppText
            variant="sectionTitle"
            weight="bold"
            color={emergencyColor}
            numberOfLines={1}
          >
            {emergencyLabel}
          </AppText>
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: 4 }}
            numberOfLines={2}
          >
            {protectedSavings > 0
              ? `${formatGbp(protectedSavings)} protected`
              : "Essential months covered"}
          </AppText>
        </AppCard>
      </View>

      {/* Upcoming Milestone / Promo Deadline Card */}
      {promoDeadline ? (
        <AppCard
          variant="elevated"
          accentBorder={
            promoDeadline.willClearBeforePromoExpiry ? "primary" : "warning"
          }
          style={styles.milestoneCard}
        >
          <View style={styles.milestoneTopRow}>
            <View style={styles.tileHeader}>
              <Flag size={16} color={colors.warning} />
              <AppText
                variant="label"
                weight="bold"
                color="textSecondary"
                style={styles.tileEyebrow}
              >
                0% Promo Expiry
              </AppText>
            </View>
            <AppBadge
              label={`${promoDeadline.daysUntilPromoExpiry}d left`}
              variant={
                promoDeadline.daysUntilPromoExpiry <= 30 ? "danger" : "warning"
              }
            />
          </View>
          <AppText variant="cardTitle" weight="bold">
            {promoDeadline.creditor} ({formatGbp(promoDeadline.outstandingBalance)})
          </AppText>
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: 4, lineHeight: 18 }}
          >
            {promoDeadline.willClearBeforePromoExpiry
              ? `On track to clear before ${formatMonthYearUtc(promoDeadline.promoExpiryDate)}.`
              : `Needs ${formatGbp(promoDeadline.requiredMonthlyToClearPromo)}/mo to clear before ${formatMonthYearUtc(promoDeadline.promoExpiryDate)} (currently ${formatGbp(promoDeadline.currentMonthlyPayment)}/mo).`}
          </AppText>
        </AppCard>
      ) : payoffMilestone ? (
        <AppCard
          variant="elevated"
          accentBorder="success"
          style={styles.milestoneCard}
        >
          <View style={styles.milestoneTopRow}>
            <View style={styles.tileHeader}>
              <Flag size={16} color={colors.success} />
              <AppText
                variant="label"
                weight="bold"
                color="textSecondary"
                style={styles.tileEyebrow}
              >
                Next Payoff Milestone
              </AppText>
            </View>
            <AppBadge
              label={`+${formatGbp(payoffMilestone.monthlyDisposableRecovered)}/mo`}
              variant="success"
            />
          </View>
          <AppText variant="cardTitle" weight="bold">
            {payoffMilestone.creditor} finishes{" "}
            {formatMonthYearUtc(payoffMilestone.completionDate)}
          </AppText>
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: 4 }}
          >
            Frees {formatGbp(payoffMilestone.monthlyDisposableRecovered)} per
            month in {payoffMilestone.remainingMonths}{" "}
            {payoffMilestone.remainingMonths === 1 ? "month" : "months"}.
          </AppText>
        </AppCard>
      ) : (
        <AppCard variant="muted" style={styles.milestoneCard}>
          <View style={styles.tileHeader}>
            <Flag size={16} color={colors.primary} />
            <AppText
              variant="label"
              weight="bold"
              color="textSecondary"
              style={styles.tileEyebrow}
            >
              Upcoming Milestones
            </AppText>
          </View>
          <AppText variant="caption" color="textSecondary">
            {upcomingBillsCount > 0
              ? `No urgent debt deadlines. You have ${upcomingBillsCount} upcoming recurring ${upcomingBillsCount === 1 ? "bill" : "bills"} scheduled.`
              : "No urgent debt deadlines or promo expiries coming up."}
          </AppText>
        </AppCard>
      )}

      {/* Repeated Emergency Withdrawal Resilience Notice */}
      {savingsResilienceSummary?.repeatedEmergencyWithdrawalDetected &&
      savingsResilienceSummary.resilienceNotice ? (
        <AppCard
          variant="muted"
          accentBorder="warning"
          style={styles.milestoneCard}
        >
          <View style={styles.noticeRow}>
            <AlertCircle
              size={16}
              color={colors.warning}
              style={{ marginTop: 2 }}
            />
            <AppText
              variant="caption"
              color="textSecondary"
              style={{ flex: 1, marginLeft: 8, lineHeight: 18 }}
            >
              {savingsResilienceSummary.resilienceNotice}
            </AppText>
          </View>
        </AppCard>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    width: "100%",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  linkButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
  },
  twoColRow: {
    flexDirection: "row",
    gap: 10,
  },
  halfCard: {
    flex: 1,
    marginVertical: 4,
  },
  tileHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginBottom: 6,
  },
  tileEyebrow: {
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  milestoneCard: {
    marginVertical: 4,
  },
  milestoneTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  noticeRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
});
