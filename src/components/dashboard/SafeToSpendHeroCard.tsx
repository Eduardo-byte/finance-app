import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import {
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  CalendarClock,
} from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppBadge } from "../ui/AppBadge";
import { AppProgressBar } from "../ui/AppProgressBar";
import {
  DashboardLiquidityMetrics,
  DashboardViewMode,
  SafeToSpendBreakdownItem,
} from "../../services/dashboard/dashboard";
import { formatGbp, formatShortDateUtc } from "../../utils/formatters";

interface SafeToSpendHeroCardProps {
  viewMode: DashboardViewMode;
  safeToSpendToday: number;
  availableCashToday: number;
  committedBeforePayday: number;
  projectedBeforePayday: number;
  projectedAfterPayday: number;
  excludedNonSpendableBalance: number;
  daysUntilPayday?: number;
  paydayProgress?: number;
  nextPaydayDate?: string;
  liquidityMetrics?: DashboardLiquidityMetrics;
  breakdown: SafeToSpendBreakdownItem[];
}

export const SafeToSpendHeroCard = ({
  viewMode,
  safeToSpendToday,
  availableCashToday,
  committedBeforePayday,
  projectedBeforePayday,
  projectedAfterPayday,
  excludedNonSpendableBalance,
  daysUntilPayday,
  paydayProgress,
  nextPaydayDate,
  liquidityMetrics,
  breakdown,
}: SafeToSpendHeroCardProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const [showBreakdown, setShowBreakdown] = useState(false);

  const isRisk =
    Boolean(liquidityMetrics?.projectedOverdraftRisk) || safeToSpendToday < 0;
  const isWatch =
    !isRisk &&
    (liquidityMetrics?.isBufferProtected === false || safeToSpendToday < 200);

  const statusVariant: "success" | "warning" | "danger" = isRisk
    ? "danger"
    : isWatch
      ? "warning"
      : "success";
  const statusLabel = isRisk ? "Risk" : isWatch ? "Watch" : "Healthy";

  const heroColor = isRisk
    ? "danger"
    : safeToSpendToday > 0
      ? "textPrimary"
      : "warning";

  const nextPaydayFormatted = formatShortDateUtc(nextPaydayDate);

  return (
    <AppCard
      variant="elevated"
      accentBorder={statusVariant}
      style={styles.heroCard}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleStack}>
          <AppText
            variant="caption"
            weight="bold"
            color="primary"
            style={styles.eyebrow}
          >
            {viewMode === "household"
              ? "Household Safe to Spend"
              : "Safe to Spend Today"}
          </AppText>
        </View>
        <AppBadge label={statusLabel} variant={statusVariant} />
      </View>

      <AppText
        variant="display"
        weight="bold"
        color={heroColor}
        style={{ marginTop: spacing.xs, marginBottom: spacing.xs }}
      >
        {formatGbp(safeToSpendToday)}
      </AppText>

      <AppText
        variant="caption"
        color="textSecondary"
        style={{ lineHeight: 18 }}
      >
        {viewMode === "household"
          ? "Combined spendable cash left before payday after joint bills, category budgets, and your safety buffer."
          : "Your disposable spendable cash left before payday after bills, category budgets, debts, and your buffer."}
      </AppText>

      {/* Four companion deterministic metrics */}
      <View style={[styles.metricsGrid, { marginTop: spacing.md }]}>
        <View
          style={[
            styles.metricTile,
            {
              backgroundColor: colors.surfaceMuted,
              borderRadius: radius.md,
              padding: spacing.sm,
            },
          ]}
        >
          <AppText variant="label" color="textSecondary">
            Available Cash
          </AppText>
          <AppText
            variant="cardTitle"
            weight="bold"
            style={{ marginTop: 2 }}
            numberOfLines={1}
          >
            {formatGbp(availableCashToday)}
          </AppText>
        </View>

        <View
          style={[
            styles.metricTile,
            {
              backgroundColor: colors.surfaceMuted,
              borderRadius: radius.md,
              padding: spacing.sm,
            },
          ]}
        >
          <AppText variant="label" color="textSecondary">
            Committed
          </AppText>
          <AppText
            variant="cardTitle"
            weight="bold"
            color={committedBeforePayday > 0 ? "warning" : "textPrimary"}
            style={{ marginTop: 2 }}
            numberOfLines={1}
          >
            {formatGbp(committedBeforePayday)}
          </AppText>
        </View>

        <View
          style={[
            styles.metricTile,
            {
              backgroundColor: colors.surfaceMuted,
              borderRadius: radius.md,
              padding: spacing.sm,
            },
          ]}
        >
          <AppText variant="label" color="textSecondary">
            Before Payday
          </AppText>
          <AppText
            variant="cardTitle"
            weight="bold"
            color={projectedBeforePayday < 0 ? "danger" : "textPrimary"}
            style={{ marginTop: 2 }}
            numberOfLines={1}
          >
            {formatGbp(projectedBeforePayday)}
          </AppText>
        </View>

        <View
          style={[
            styles.metricTile,
            {
              backgroundColor: colors.surfaceMuted,
              borderRadius: radius.md,
              padding: spacing.sm,
            },
          ]}
        >
          <AppText variant="label" color="textSecondary">
            After Payday
          </AppText>
          <AppText
            variant="cardTitle"
            weight="bold"
            color={
              projectedAfterPayday < 0
                ? "danger"
                : projectedAfterPayday > 0
                  ? "success"
                  : "textPrimary"
            }
            style={{ marginTop: 2 }}
            numberOfLines={1}
          >
            {formatGbp(projectedAfterPayday)}
          </AppText>
        </View>
      </View>

      {/* Payday countdown bar */}
      {daysUntilPayday !== undefined && (
        <View style={{ marginTop: spacing.md }}>
          <View style={styles.paydayRow}>
            <View style={styles.inlineRow}>
              <CalendarClock size={14} color={colors.textSecondary} />
              <AppText
                variant="caption"
                color="textSecondary"
                style={{ marginLeft: 6 }}
              >
                {nextPaydayFormatted
                  ? `Next payday: ${nextPaydayFormatted}`
                  : "Payday countdown"}
              </AppText>
            </View>
            <AppText variant="caption" weight="semibold" color="primary">
              {daysUntilPayday} {daysUntilPayday === 1 ? "day" : "days"} left
            </AppText>
          </View>
          <AppProgressBar
            progress={paydayProgress ?? 0}
            color={colors.primary}
            height={6}
          />
        </View>
      )}

      {/* Excluded protected savings note */}
      {excludedNonSpendableBalance > 0 && (
        <View
          style={[
            styles.protectedNote,
            {
              marginTop: spacing.sm,
              borderTopColor: colors.border,
              paddingTop: spacing.sm,
            },
          ]}
        >
          <ShieldCheck size={14} color={colors.primary} />
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginLeft: 6, flex: 1 }}
          >
            {formatGbp(excludedNonSpendableBalance)} in savings or protected
            accounts stays ring-fenced from Safe to Spend.
          </AppText>
        </View>
      )}

      {/* Expandable derivation breakdown */}
      {breakdown.length > 0 && (
        <View
          style={[
            styles.breakdownSection,
            {
              marginTop: spacing.sm,
              borderTopColor: colors.border,
              paddingTop: spacing.sm,
            },
          ]}
        >
          <TouchableOpacity
            style={styles.breakdownToggle}
            onPress={() => setShowBreakdown((prev) => !prev)}
            activeOpacity={0.7}
            accessibilityRole="button"
            accessibilityLabel="Toggle Safe to Spend calculation breakdown"
          >
            <AppText variant="caption" weight="semibold" color="primary">
              {showBreakdown
                ? "Hide calculation breakdown"
                : "How this is calculated"}
            </AppText>
            {showBreakdown ? (
              <ChevronUp size={16} color={colors.primary} />
            ) : (
              <ChevronDown size={16} color={colors.primary} />
            )}
          </TouchableOpacity>

          {showBreakdown && (
            <View style={{ marginTop: spacing.sm, gap: spacing.xs }}>
              {breakdown.map((item) => {
                const isTotalRow = item.sign === "=";
                const amountText =
                  item.sign === "-" && item.amount > 0
                    ? `-${formatGbp(item.amount)}`
                    : item.sign === "+" && item.amount > 0
                      ? `+${formatGbp(item.amount)}`
                      : formatGbp(item.amount);
                return (
                  <View
                    key={item.key}
                    style={[
                      styles.breakdownRow,
                      isTotalRow && {
                        borderTopWidth: 1,
                        borderTopColor: colors.border,
                        paddingTop: spacing.xs,
                        marginTop: 2,
                      },
                    ]}
                  >
                    <View style={styles.breakdownLabelCol}>
                      <AppText
                        variant="caption"
                        weight={isTotalRow ? "bold" : "medium"}
                        color={isTotalRow ? "textPrimary" : "textSecondary"}
                      >
                        {item.label}
                      </AppText>
                      {item.detail ? (
                        <AppText variant="label" color="textSecondary">
                          {item.detail}
                        </AppText>
                      ) : null}
                    </View>
                    <AppText
                      variant="caption"
                      weight={isTotalRow ? "bold" : "semibold"}
                      color={
                        isTotalRow
                          ? item.amount < 0
                            ? "danger"
                            : "primary"
                          : item.sign === "-"
                            ? "warning"
                            : "textPrimary"
                      }
                    >
                      {amountText}
                    </AppText>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      )}
    </AppCard>
  );
};

const styles = StyleSheet.create({
  heroCard: {
    marginVertical: 6,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  titleStack: {
    flex: 1,
  },
  eyebrow: {
    textTransform: "uppercase",
    letterSpacing: 0.8,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  metricTile: {
    width: "48%",
    flexGrow: 1,
  },
  paydayRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  inlineRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  protectedNote: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderTopWidth: 1,
  },
  breakdownSection: {
    borderTopWidth: 1,
  },
  breakdownToggle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 2,
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 12,
  },
  breakdownLabelCol: {
    flex: 1,
  },
});
