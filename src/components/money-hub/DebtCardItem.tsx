import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import {
  ArrowLeftRight,
  CheckCircle2,
  Clock,
  Pencil,
  PoundSterling,
  Trash2,
} from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { DebtRecord } from "../../services/debts/debts";
import {
  formatAprPercent,
  getDebtStatusLabel,
  getDebtTypeLabel,
  getPromoBadgeTone,
  getPromoCountdownLabel,
} from "../../utils/debtFormatting";
import {
  formatGbp,
  formatMonthYearUtc,
  formatShortDateUtc,
} from "../../utils/formatters";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";

interface DebtCardItemProps {
  debt: DebtRecord;
  onRecordPayment: (debt: DebtRecord) => void;
  onMarkPaidOff: (debt: DebtRecord) => void;
  onSimulateTransfer: (debt: DebtRecord) => void;
  onEdit: (debt: DebtRecord) => void;
  onDelete: (debt: DebtRecord) => void;
}

export const DebtCardItem = ({
  debt,
  onRecordPayment,
  onMarkPaidOff,
  onSimulateTransfer,
  onEdit,
  onDelete,
}: DebtCardItemProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const metrics = debt.metrics;
  const isActive = debt.status === "active";
  const isRevolving = debt.repayment_structure === "revolving";

  const promoLabel = getPromoCountdownLabel(
    metrics.daysUntilPromoExpiry,
    metrics.isPromoActive,
  );
  const promoTone = getPromoBadgeTone(
    metrics.promoWarningWindow,
    metrics.willClearBeforePromoExpiry,
  );
  const promoAccentColor =
    promoTone === "danger"
      ? colors.danger
      : promoTone === "warning"
        ? colors.warning
        : colors.primary;

  const progressRatio = (() => {
    if (isRevolving && debt.credit_limit && debt.credit_limit > 0) {
      return Math.min(1, Math.max(0, debt.outstanding_balance / debt.credit_limit));
    }
    if (debt.original_amount > 0) {
      const paidRatio =
        (debt.original_amount - debt.outstanding_balance) / debt.original_amount;
      return Math.min(1, Math.max(0, paidRatio));
    }
    return isActive ? 0 : 1;
  })();

  const progressColor = isRevolving
    ? progressRatio >= 0.75
      ? colors.danger
      : progressRatio >= 0.5
        ? colors.warning
        : colors.primary
    : colors.primary;

  return (
    <AppCard style={{ padding: spacing.md, marginBottom: spacing.sm }}>
      <View style={styles.topRow}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <View style={styles.badgeRow}>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderRadius: radius.full,
                },
              ]}
            >
              <AppText variant="caption" weight="semibold" color="textSecondary">
                {getDebtTypeLabel(debt.debt_type)}
              </AppText>
            </View>
            <View
              style={[
                styles.badge,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderRadius: radius.full,
                },
              ]}
            >
              <AppText variant="caption" weight="semibold" color="textSecondary">
                {debt.owner_scope === "household" ? "Household" : "Personal"}
              </AppText>
            </View>
            {!isActive && (
              <View
                style={[
                  styles.badge,
                  {
                    backgroundColor: colors.primary,
                    borderRadius: radius.full,
                  },
                ]}
              >
                <AppText variant="caption" weight="bold" color="white">
                  {getDebtStatusLabel(debt.status)}
                </AppText>
              </View>
            )}
          </View>

          <AppText variant="body" weight="bold" style={{ marginTop: 6 }}>
            {debt.creditor}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {metrics.isPromoActive && debt.promo_apr_percent !== null
              ? `${debt.promo_apr_percent?.toFixed(1)}% promo (reverts to ${formatAprPercent(debt.apr_percent)})`
              : formatAprPercent(debt.apr_percent)}
            {debt.payment_day ? ` · Due day ${debt.payment_day}` : ""}
          </AppText>
        </View>

        <View style={{ alignItems: "flex-end" }}>
          <AppText variant="cardTitle" weight="bold">
            {formatGbp(debt.outstanding_balance)}
          </AppText>
          <AppText variant="caption" color="textSecondary">
            {formatGbp(metrics.effectiveMonthlyPayment)}/mo
          </AppText>
        </View>
      </View>

      {/* Utilization bar (revolving) or Paid-off progress bar (fixed-term) */}
      <View style={{ marginTop: spacing.sm }}>
        <View style={styles.progressLabels}>
          <AppText variant="caption" color="textSecondary">
            {isRevolving && metrics.utilizationPercent !== null
              ? `Credit utilization: ${metrics.utilizationPercent.toFixed(0)}%`
              : debt.original_amount > 0
                ? `Paid off: ${Math.round(progressRatio * 100)}% of ${formatGbp(debt.original_amount)}`
                : "Remaining balance"}
          </AppText>
          {metrics.projectedPayoffDate && isActive && (
            <AppText variant="caption" color="textSecondary">
              Payoff: {formatMonthYearUtc(metrics.projectedPayoffDate)}
            </AppText>
          )}
        </View>
        <View
          style={[
            styles.progressTrack,
            { backgroundColor: colors.surfaceMuted, borderRadius: radius.full },
          ]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: `${Math.round(progressRatio * 100)}%`,
                backgroundColor: progressColor,
                borderRadius: radius.full,
              },
            ]}
          />
        </View>
      </View>

      {/* 0% Promo Countdown & Required Monthly Payoff Warning */}
      {isActive && promoLabel && (
        <View
          style={[
            styles.calloutBox,
            {
              backgroundColor: colors.surfaceMuted,
              borderLeftColor: promoAccentColor,
              borderRadius: radius.md,
              marginTop: spacing.sm,
            },
          ]}
        >
          <View style={styles.calloutHeader}>
            <Clock size={14} color={promoAccentColor} />
            <AppText
              variant="caption"
              weight="bold"
              style={{ marginLeft: 6, color: promoAccentColor }}
            >
              {promoLabel} (ends {formatShortDateUtc(debt.promo_expiry_date)})
            </AppText>
          </View>
          {metrics.requiredMonthlyToClearPromo !== null && (
            <AppText
              variant="caption"
              color="textSecondary"
              style={{ marginTop: 2 }}
            >
              Required to clear before expiry:{" "}
              {formatGbp(metrics.requiredMonthlyToClearPromo)}/mo
              {metrics.willClearBeforePromoExpiry === false &&
              metrics.remainingBalanceAtPromoExpiry !== null
                ? ` · At current payment, ${formatGbp(metrics.remainingBalanceAtPromoExpiry)} will remain.`
                : " · On track to clear in time."}
            </AppText>
          )}
        </View>
      )}

      {/* Payoff disposable income recovered & insufficient payment warning */}
      {isActive && (
        <View style={[styles.metaRow, { marginTop: spacing.sm }]}>
          {metrics.isPaymentInsufficientForInterest ? (
            <AppText variant="caption" weight="semibold" color="danger">
              Current monthly payment does not cover monthly interest.
            </AppText>
          ) : (
            <AppText variant="caption" color="textSecondary">
              Frees +{formatGbp(metrics.monthlyDisposableRecovered)}/mo once
              cleared
              {metrics.estimatedTotalInterest !== null
                ? ` · Est. interest ${formatGbp(metrics.estimatedTotalInterest)}`
                : ""}
            </AppText>
          )}
        </View>
      )}

      {/* Action Row */}
      <View
        style={[
          styles.actionsRow,
          { borderTopColor: colors.border, marginTop: spacing.sm },
        ]}
      >
        {isActive && (
          <TouchableOpacity
            onPress={() => onRecordPayment(debt)}
            style={[
              styles.actionChip,
              {
                backgroundColor: colors.primary,
                borderRadius: radius.md,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Record payment for ${debt.creditor}`}
          >
            <PoundSterling size={13} color="#ffffff" />
            <AppText
              variant="caption"
              weight="bold"
              color="white"
              style={{ marginLeft: 4 }}
            >
              Record Payment
            </AppText>
          </TouchableOpacity>
        )}

        {isActive && isRevolving && (
          <TouchableOpacity
            onPress={() => onSimulateTransfer(debt)}
            style={[
              styles.actionChip,
              {
                backgroundColor: colors.surfaceMuted,
                borderRadius: radius.md,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Simulate balance transfer for ${debt.creditor}`}
          >
            <ArrowLeftRight size={13} color={colors.primary} />
            <AppText
              variant="caption"
              weight="semibold"
              color="primary"
              style={{ marginLeft: 4 }}
            >
              0% Sim
            </AppText>
          </TouchableOpacity>
        )}

        {isActive && (
          <TouchableOpacity
            onPress={() => onMarkPaidOff(debt)}
            style={[
              styles.actionChip,
              {
                backgroundColor: colors.surfaceMuted,
                borderRadius: radius.md,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel={`Mark ${debt.creditor} paid off`}
          >
            <CheckCircle2 size={13} color={colors.textPrimary} />
            <AppText
              variant="caption"
              weight="semibold"
              style={{ marginLeft: 4 }}
            >
              Paid Off
            </AppText>
          </TouchableOpacity>
        )}

        <View style={styles.iconActions}>
          <TouchableOpacity
            onPress={() => onEdit(debt)}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel={`Edit ${debt.creditor}`}
          >
            <Pencil size={15} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onDelete(debt)}
            style={styles.iconBtn}
            accessibilityRole="button"
            accessibilityLabel={`Delete ${debt.creditor}`}
          >
            <Trash2 size={15} color={colors.danger} />
          </TouchableOpacity>
        </View>
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  progressTrack: {
    height: 6,
    overflow: "hidden",
  },
  progressFill: {
    height: 6,
  },
  calloutBox: {
    borderLeftWidth: 3,
    padding: 10,
  },
  calloutHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionsRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
    borderTopWidth: 1,
    paddingTop: 10,
  },
  actionChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    minHeight: 36,
  },
  iconActions: {
    flexDirection: "row",
    marginLeft: "auto",
    gap: 4,
  },
  iconBtn: {
    padding: 8,
    minWidth: 36,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});
