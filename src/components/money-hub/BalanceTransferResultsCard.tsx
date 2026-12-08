import React from "react";
import { View, StyleSheet } from "react-native";
import {
  AlertCircle,
  CheckCircle2,
  ShieldAlert,
  TrendingDown,
} from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { BalanceTransferSimulationResult } from "../../services/debts/debts";
import { formatGbp, formatMonthYearUtc, formatShortDateUtc } from "../../utils/formatters";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";

interface BalanceTransferResultsCardProps {
  result: BalanceTransferSimulationResult;
}

export const BalanceTransferResultsCard = ({
  result,
}: BalanceTransferResultsCardProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const offer = result.transferOffer;
  const { keepCurrentPath, balanceTransfer, payOffFromSavings, payOffFromMonthlyIncome } =
    result.comparisons;

  return (
    <View style={{ marginTop: spacing.md }}>
      {/* Option 1: 0% Balance Transfer Hero Card */}
      <AppCard
        style={{
          padding: spacing.md,
          borderColor: colors.primary,
          borderWidth: 1,
          marginBottom: spacing.sm,
        }}
      >
        <View style={styles.cardHeader}>
          <TrendingDown size={16} color={colors.primary} />
          <AppText variant="label" weight="bold" color="primary" style={{ marginLeft: 6 }}>
            Option 1 · 0% Balance Transfer ({offer.newPromoMonths} months)
          </AppText>
        </View>

        <View style={[styles.gridRow, { marginTop: spacing.sm }]}>
          <View style={[styles.tile, { backgroundColor: colors.surfaceMuted, borderRadius: radius.md }]}>
            <AppText variant="caption" color="textSecondary">Transfer Fee ({offer.transferFeePercent.toFixed(2)}%)</AppText>
            <AppText variant="body" weight="bold">{formatGbp(offer.transferFee)}</AppText>
          </View>
          <View style={[styles.tile, { backgroundColor: colors.surfaceMuted, borderRadius: radius.md }]}>
            <AppText variant="caption" color="textSecondary">New Balance</AppText>
            <AppText variant="body" weight="bold">{formatGbp(offer.newOutstandingBalance)}</AppText>
          </View>
        </View>

        <View style={[styles.gridRow, { marginTop: spacing.xs }]}>
          <View style={[styles.tile, { backgroundColor: colors.surfaceMuted, borderRadius: radius.md }]}>
            <AppText variant="caption" color="textSecondary">Required to Clear Promo</AppText>
            <AppText variant="body" weight="bold" color="primary">
              {formatGbp(offer.requiredMonthlyToClearPromo)}/mo
            </AppText>
          </View>
          <View style={[styles.tile, { backgroundColor: colors.surfaceMuted, borderRadius: radius.md }]}>
            <AppText variant="caption" color="textSecondary">Monthly Cash-Flow Delta</AppText>
            <AppText
              variant="body"
              weight="bold"
              color={balanceTransfer.monthlyCashflowDelta <= 0 ? "primary" : "warning"}
            >
              {formatGbp(balanceTransfer.monthlyCashflowDelta, { showSign: true })}/mo
            </AppText>
          </View>
        </View>

        <AppText variant="caption" color="textSecondary" style={{ marginTop: spacing.sm }}>
          Promo ends {formatShortDateUtc(offer.newPromoExpiryDate)} ·{" "}
          {offer.willClearBeforeNewPromoExpiry
            ? "Planned payment clears full balance before expiry."
            : `${formatGbp(offer.remainingBalanceAtNewPromoExpiry)} would remain at ${offer.postPromoAprPercent.toFixed(1)}% APR.`}
        </AppText>

        {keepCurrentPath.netSavingsByTransferring !== null && (
          <View style={[styles.savingsRow, { marginTop: spacing.xs }]}>
            <CheckCircle2
              size={14}
              color={
                keepCurrentPath.netSavingsByTransferring >= 0
                  ? colors.primary
                  : colors.warning
              }
            />
            <AppText
              variant="caption"
              weight="bold"
              color={
                keepCurrentPath.netSavingsByTransferring >= 0
                  ? "primary"
                  : "warning"
              }
              style={{ marginLeft: 6 }}
            >
              {keepCurrentPath.netSavingsByTransferring >= 0
                ? `Estimated net savings vs current path: ${formatGbp(keepCurrentPath.netSavingsByTransferring)}`
                : `Costs ${formatGbp(Math.abs(keepCurrentPath.netSavingsByTransferring))} more than current path`}
            </AppText>
          </View>
        )}
      </AppCard>

      {/* Option 2: Keep Current Path */}
      <AppCard style={{ padding: spacing.md, marginBottom: spacing.sm }}>
        <AppText variant="label" weight="bold">
          Option 2 · Keep Current Path
        </AppText>
        <AppText variant="caption" color="textSecondary" style={{ marginTop: 4 }}>
          Current payment: {formatGbp(keepCurrentPath.currentMonthlyPayment)}/mo
          {keepCurrentPath.projectedPayoffDate
            ? ` · Payoff ${formatMonthYearUtc(keepCurrentPath.projectedPayoffDate)}`
            : ""}
        </AppText>
        <AppText variant="caption" color="textSecondary" style={{ marginTop: 2 }}>
          {keepCurrentPath.isPaymentInsufficientForInterest
            ? "Current monthly payment is too low to clear interest."
            : `Est. interest: ${formatGbp(keepCurrentPath.estimatedTotalInterest ?? 0)} · Total cost: ${formatGbp(keepCurrentPath.totalEstimatedCost ?? 0)}`}
        </AppText>
      </AppCard>

      {/* Option 3: Pay Off From Savings */}
      <AppCard style={{ padding: spacing.md, marginBottom: spacing.sm }}>
        <AppText variant="label" weight="bold">
          Option 3 · Pay Off From Savings
        </AppText>
        <AppText variant="caption" color="textSecondary" style={{ marginTop: 4 }}>
          Upfront cash needed: {formatGbp(payOffFromSavings.upfrontCashRequired)} ·
          Non-emergency savings available: {formatGbp(payOffFromSavings.nonEmergencySavings)}
        </AppText>
        <AppText
          variant="caption"
          weight="semibold"
          color={
            payOffFromSavings.canAffordWithoutTouchingEmergencyFund
              ? "primary"
              : "warning"
          }
          style={{ marginTop: 2 }}
        >
          {payOffFromSavings.canAffordWithoutTouchingEmergencyFund
            ? `Affordable without touching your protected Emergency Fund · Frees +${formatGbp(payOffFromSavings.monthlyCashflowFreed)}/mo`
            : `Would dip ${formatGbp(payOffFromSavings.emergencyFundShortfall)} into protected emergency savings`}
        </AppText>
      </AppCard>

      {/* Option 4: Pay Off From Monthly Income */}
      <AppCard style={{ padding: spacing.md, marginBottom: spacing.sm }}>
        <AppText variant="label" weight="bold">
          Option 4 · Pay Off From Monthly Income ({payOffFromMonthlyIncome.targetMonths} mo)
        </AppText>
        <AppText variant="caption" color="textSecondary" style={{ marginTop: 4 }}>
          Required payment: {formatGbp(payOffFromMonthlyIncome.requiredMonthlyPayment)}/mo ·
          Est. interest: {formatGbp(payOffFromMonthlyIncome.estimatedTotalInterest)}
        </AppText>
        <AppText variant="caption" color="textSecondary" style={{ marginTop: 2 }}>
          Total estimated cost: {formatGbp(payOffFromMonthlyIncome.totalEstimatedCost)}
          {payOffFromMonthlyIncome.costDeltaVsTransfer !== null
            ? ` (${formatGbp(payOffFromMonthlyIncome.costDeltaVsTransfer, { showSign: true })} vs transfer)`
            : ""}
        </AppText>
      </AppCard>

      {/* Mandatory Unconfirmed Assumptions Box (Rule F10) */}
      {result.unconfirmedAssumptions.length > 0 && (
        <AppCard
          style={{
            padding: spacing.md,
            borderColor: colors.warning,
            borderWidth: 1,
          }}
        >
          <View style={styles.cardHeader}>
            <ShieldAlert size={16} color={colors.warning} />
            <AppText variant="label" weight="bold" style={{ marginLeft: 6 }}>
              Unconfirmed Assumptions (Simulation Only)
            </AppText>
          </View>
          {result.unconfirmedAssumptions.map((assumption, idx) => (
            <View key={`${idx}-${assumption.slice(0, 20)}`} style={styles.assumptionRow}>
              <AlertCircle size={13} color={colors.warning} style={{ marginTop: 2 }} />
              <AppText
                variant="caption"
                color="textSecondary"
                style={{ flex: 1, marginLeft: 6 }}
              >
                {assumption}
              </AppText>
            </View>
          ))}
        </AppCard>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  cardHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  gridRow: {
    flexDirection: "row",
    gap: 8,
  },
  tile: {
    flex: 1,
    padding: 10,
  },
  savingsRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  assumptionRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginTop: 6,
  },
});
