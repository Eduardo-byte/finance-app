import React from "react";
import { View, StyleSheet } from "react-native";
import { Shield, AlertTriangle, TrendingUp } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { SavingsResilienceResponse } from "../../services/savings/savings";
import { formatCoverageMonths } from "../../utils/savingsMetrics";
import { formatGbp } from "../../utils/formatters";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppBadge } from "../ui/AppBadge";

interface SavingsResilienceCardProps {
  resilience: SavingsResilienceResponse | null;
}

export const SavingsResilienceCard = ({
  resilience,
}: SavingsResilienceCardProps) => {
  const { colors, spacing, radius } = useAppTheme();

  if (!resilience) {
    return null;
  }

  const months = resilience.emergencyFundCoverageMonths;
  const coverageAccent: "success" | "warning" | "danger" | "primary" =
    months === null
      ? "primary"
      : months >= 3
        ? "success"
        : months >= 1
          ? "warning"
          : "danger";

  const coverageBadgeLabel =
    months === null
      ? "Set essential costs"
      : months >= 6
        ? "6+ months strong"
        : months >= 3
          ? "3+ months covered"
          : "Building buffer";

  const coverageBadgeVariant: "success" | "warning" | "danger" | "neutral" =
    months === null
      ? "neutral"
      : months >= 3
        ? "success"
        : months >= 1
          ? "warning"
          : "danger";

  return (
    <View style={{ marginBottom: spacing.md }}>
      {/* Repeated Emergency Withdrawal Warning Banner */}
      {resilience.repeatedEmergencyWithdrawalDetected ? (
        <AppCard
          variant="elevated"
          accentBorder="danger"
          style={{ marginBottom: spacing.sm }}
        >
          <View style={styles.bannerRow}>
            <AlertTriangle
              size={18}
              color={colors.danger}
              style={{ marginTop: 2 }}
            />
            <View style={{ flex: 1, marginLeft: 10 }}>
              <AppText variant="cardTitle" weight="bold" color="danger">
                Repeated Emergency Fund Withdrawals
              </AppText>
              <AppText
                variant="caption"
                color="textSecondary"
                style={{ marginTop: 4, lineHeight: 18 }}
              >
                {resilience.resilienceNotice ||
                  `You made ${resilience.recentEmergencyWithdrawalCount} emergency withdrawals totalling ${formatGbp(resilience.recentEmergencyWithdrawalTotal)} over the last 90 days.`}
              </AppText>
            </View>
          </View>
        </AppCard>
      ) : resilience.resilienceNotice ? (
        <AppCard
          variant="muted"
          accentBorder="warning"
          style={{ marginBottom: spacing.sm }}
        >
          <View style={styles.bannerRow}>
            <AlertTriangle
              size={16}
              color={colors.warning}
              style={{ marginTop: 2 }}
            />
            <AppText
              variant="caption"
              color="textSecondary"
              style={{ flex: 1, marginLeft: 8, lineHeight: 18 }}
            >
              {resilience.resilienceNotice}
            </AppText>
          </View>
        </AppCard>
      ) : null}

      {/* Emergency Fund Coverage Card */}
      <AppCard
        variant="elevated"
        accentBorder={coverageAccent}
        style={{ marginBottom: spacing.sm }}
      >
        <View style={styles.headerRow}>
          <View style={styles.titleRow}>
            <Shield size={17} color={colors.primary} />
            <AppText
              variant="label"
              weight="bold"
              color="textSecondary"
              style={styles.eyebrow}
            >
              Emergency Fund Coverage
            </AppText>
          </View>
          <AppBadge label={coverageBadgeLabel} variant={coverageBadgeVariant} />
        </View>

        <View style={[styles.coverageValueRow, { marginTop: spacing.xs }]}>
          <AppText
            variant="display"
            weight="bold"
            color={coverageAccent === "primary" ? "textPrimary" : coverageAccent}
          >
            {formatCoverageMonths(months)}
          </AppText>
          <View style={{ flex: 1, marginLeft: spacing.md }}>
            <AppText variant="caption" color="textSecondary">
              Essential costs:{" "}
              <AppText variant="caption" weight="semibold" color="textPrimary">
                {formatGbp(resilience.essentialMonthlyExpenses)}/mo
              </AppText>
            </AppText>
            <AppText
              variant="caption"
              color="textSecondary"
              style={{ marginTop: 2 }}
            >
              3-mo target:{" "}
              <AppText variant="caption" weight="semibold" color="textPrimary">
                {resilience.threeMonthGap > 0
                  ? `${formatGbp(resilience.threeMonthGap)} to go`
                  : "Met"}
              </AppText>
            </AppText>
            <AppText
              variant="caption"
              color="textSecondary"
              style={{ marginTop: 2 }}
            >
              6-mo target:{" "}
              <AppText variant="caption" weight="semibold" color="textPrimary">
                {resilience.sixMonthGap > 0
                  ? `${formatGbp(resilience.sixMonthGap)} to go`
                  : "Met"}
              </AppText>
            </AppText>
          </View>
        </View>

        {/* 3-Bucket Savings Partition */}
        <View
          style={[
            styles.bucketsRow,
            {
              marginTop: spacing.md,
              paddingTop: spacing.sm,
              borderTopColor: colors.border,
            },
          ]}
        >
          <View
            style={[
              styles.bucketTile,
              {
                backgroundColor: colors.surfaceMuted,
                borderRadius: radius.md,
                padding: spacing.sm,
              },
            ]}
          >
            <AppText variant="label" color="textSecondary">
              Protected
            </AppText>
            <AppText
              variant="body"
              weight="bold"
              color="primary"
              numberOfLines={1}
              style={{ marginTop: 2 }}
            >
              {formatGbp(resilience.protectedSavings)}
            </AppText>
          </View>

          <View
            style={[
              styles.bucketTile,
              {
                backgroundColor: colors.surfaceMuted,
                borderRadius: radius.md,
                padding: spacing.sm,
              },
            ]}
          >
            <AppText variant="label" color="textSecondary">
              Allocated
            </AppText>
            <AppText
              variant="body"
              weight="bold"
              numberOfLines={1}
              style={{ marginTop: 2 }}
            >
              {formatGbp(resilience.allocatedSavings)}
            </AppText>
          </View>

          <View
            style={[
              styles.bucketTile,
              {
                backgroundColor: colors.surfaceMuted,
                borderRadius: radius.md,
                padding: spacing.sm,
              },
            ]}
          >
            <AppText variant="label" color="textSecondary">
              Unallocated
            </AppText>
            <AppText
              variant="body"
              weight="bold"
              numberOfLines={1}
              style={{ marginTop: 2 }}
            >
              {formatGbp(resilience.unallocatedSavings)}
            </AppText>
          </View>
        </View>

        {/* Monthly Savings Pace Strip */}
        <View
          style={[
            styles.paceRow,
            {
              marginTop: spacing.sm,
              paddingTop: spacing.sm,
              borderTopColor: colors.border,
            },
          ]}
        >
          <View style={styles.titleRow}>
            <TrendingUp size={14} color={colors.primary} />
            <AppText
              variant="caption"
              color="textSecondary"
              style={{ marginLeft: 6 }}
            >
              Total savings:{" "}
              <AppText variant="caption" weight="bold" color="textPrimary">
                {formatGbp(resilience.totalSavings)}
              </AppText>
            </AppText>
          </View>
          <AppText variant="caption" color="textSecondary">
            Month net:{" "}
            <AppText
              variant="caption"
              weight="bold"
              color={
                resilience.actualNetMonthlySavings < 0 ? "danger" : "success"
              }
            >
              {formatGbp(resilience.actualNetMonthlySavings, {
                showSign: resilience.actualNetMonthlySavings !== 0,
              })}
            </AppText>
            {resilience.plannedMonthlySavings > 0
              ? ` / ${formatGbp(resilience.plannedMonthlySavings)}`
              : ""}
          </AppText>
        </View>
      </AppCard>
    </View>
  );
};

const styles = StyleSheet.create({
  bannerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  eyebrow: {
    marginLeft: 6,
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  coverageValueRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  bucketsRow: {
    flexDirection: "row",
    gap: 8,
    borderTopWidth: 1,
  },
  bucketTile: {
    flex: 1,
  },
  paceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
    borderTopWidth: 1,
  },
});
