import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronRight,
} from "lucide-react-native";
import {
  ForecastMonthPoint,
  ForecastResult,
} from "../../services/forecast/forecast";
import {
  filterLoanCompletionMilestones,
  formatForecastMonthKey,
  formatSignedGbpDelta,
} from "../../utils/forecastFormatting";
import { formatGbp, formatShortDateUtc } from "../../utils/formatters";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";

interface ForecastSummaryBannerProps {
  data: ForecastResult;
}

export const ForecastSummaryBanner = ({ data }: ForecastSummaryBannerProps) => {
  const { colors, spacing, radius } = useAppTheme();

  return (
    <View style={{ gap: spacing.sm }}>
      {data.summary.shortageMonthsCount > 0 ? (
        <View
          style={[
            styles.statusBanner,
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
              Potential cash shortage in {data.summary.shortageMonthsCount}{" "}
              {data.summary.shortageMonthsCount === 1 ? "month" : "months"}
            </AppText>
            <AppText variant="label" color="textSecondary" style={{ marginTop: 2 }}>
              Earliest shortage on{" "}
              {formatShortDateUtc(data.summary.firstCashShortageDate)} · Lowest
              balance {formatGbp(data.summary.lowestProjectedBalance)}
            </AppText>
          </View>
        </View>
      ) : data.summary.belowBufferMonthsCount > 0 ? (
        <View
          style={[
            styles.statusBanner,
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
              Below {formatGbp(data.minimumSafeBuffer)} safe buffer in{" "}
              {data.summary.belowBufferMonthsCount}{" "}
              {data.summary.belowBufferMonthsCount === 1 ? "month" : "months"}
            </AppText>
            <AppText variant="label" color="textSecondary" style={{ marginTop: 2 }}>
              Lowest projected day is{" "}
              {formatGbp(data.summary.lowestProjectedBalance)} on{" "}
              {formatShortDateUtc(data.summary.lowestProjectedBalanceDate)}.
            </AppText>
          </View>
        </View>
      ) : (
        <View
          style={[
            styles.statusBanner,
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
              No cash shortages projected over {data.monthsCount} months
            </AppText>
            <AppText variant="label" color="textSecondary" style={{ marginTop: 2 }}>
              Lowest projected balance:{" "}
              {formatGbp(data.summary.lowestProjectedBalance)} on{" "}
              {formatShortDateUtc(data.summary.lowestProjectedBalanceDate)}.
            </AppText>
          </View>
        </View>
      )}

      <AppCard variant="elevated" style={styles.card}>
        <AppText variant="cardTitle" weight="bold" style={{ marginBottom: 10 }}>
          Projected Position After {data.monthsCount} Months
        </AppText>
        <View style={styles.snapshotGrid}>
          {[
            {
              label: "Spendable Balance",
              end: data.endingSnapshot.spendableBalance,
              delta:
                data.endingSnapshot.spendableBalance -
                data.startingSnapshot.spendableBalance,
              invertColor: false,
            },
            {
              label: "Total Savings",
              end: data.endingSnapshot.savingsBalance,
              delta:
                data.endingSnapshot.savingsBalance -
                data.startingSnapshot.savingsBalance,
              invertColor: false,
            },
            {
              label: "Total Debt",
              end: data.endingSnapshot.debtBalance,
              delta:
                data.endingSnapshot.debtBalance -
                data.startingSnapshot.debtBalance,
              invertColor: true,
            },
            {
              label: "Net Worth",
              end: data.endingSnapshot.netFinancialPosition,
              delta:
                data.endingSnapshot.netFinancialPosition -
                data.startingSnapshot.netFinancialPosition,
              invertColor: false,
            },
          ].map((tile) => {
            const isPositiveDelta = tile.invertColor
              ? tile.delta <= 0
              : tile.delta >= 0;
            return (
              <View
                key={tile.label}
                style={[
                  styles.snapshotTile,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderRadius: radius.sm,
                  },
                ]}
              >
                <AppText variant="label" color="textSecondary">
                  {tile.label}
                </AppText>
                <AppText
                  variant="cardTitle"
                  weight="bold"
                  color={tile.end < 0 ? "danger" : "textPrimary"}
                  style={{ marginTop: 2 }}
                >
                  {formatGbp(tile.end)}
                </AppText>
                <AppText
                  variant="label"
                  weight="semibold"
                  color={isPositiveDelta ? "success" : "danger"}
                  style={{ marginTop: 2 }}
                >
                  {formatSignedGbpDelta(tile.delta)}
                </AppText>
              </View>
            );
          })}
        </View>
      </AppCard>
    </View>
  );
};

interface ForecastMilestonesAndMonthsCardProps {
  data: ForecastResult;
  onInspectMonth: (month: ForecastMonthPoint) => void;
}

export const ForecastMilestonesAndMonthsCard = ({
  data,
  onInspectMonth,
}: ForecastMilestonesAndMonthsCardProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const loanCompletionJumps = filterLoanCompletionMilestones(data.milestones);

  return (
    <View style={{ gap: spacing.sm }}>
      {loanCompletionJumps.length > 0 ? (
        <AppCard variant="elevated" style={styles.card}>
          <View style={styles.rowCenter}>
            <Award size={17} color={colors.success} />
            <AppText
              variant="cardTitle"
              weight="bold"
              style={{ marginLeft: spacing.xs + 2 }}
            >
              Loan-Completion Disposable Jumps
            </AppText>
          </View>
          <View style={{ gap: 8, marginTop: 10 }}>
            {loanCompletionJumps.map((milestone, idx) => (
              <View
                key={`${milestone.entityId || milestone.title}-${idx}`}
                style={[
                  styles.jumpCard,
                  {
                    backgroundColor: `${colors.success}10`,
                    borderColor: `${colors.success}40`,
                    borderRadius: radius.sm,
                  },
                ]}
              >
                <View style={styles.jumpHeader}>
                  <AppText
                    variant="caption"
                    weight="bold"
                    color="textPrimary"
                    style={{ flex: 1 }}
                  >
                    {milestone.title}
                  </AppText>
                  {milestone.monthlyDisposableRecovered ? (
                    <View
                      style={[
                        styles.jumpBadge,
                        {
                          backgroundColor: `${colors.success}22`,
                          borderRadius: radius.full,
                        },
                      ]}
                    >
                      <AppText variant="label" weight="bold" color="success">
                        +{formatGbp(milestone.monthlyDisposableRecovered)}/mo
                      </AppText>
                    </View>
                  ) : null}
                </View>
                <AppText variant="label" color="textSecondary" style={{ marginTop: 2 }}>
                  {formatForecastMonthKey(milestone.month)} · {milestone.detail}
                </AppText>
              </View>
            ))}
          </View>
        </AppCard>
      ) : null}

      <AppCard variant="elevated" style={styles.card}>
        <AppText variant="cardTitle" weight="bold">
          Month-by-Month Projection
        </AppText>
        <AppText
          variant="label"
          color="textSecondary"
          style={{ marginTop: 2, marginBottom: 8 }}
        >
          Tap any month to inspect its exact calculation sheet.
        </AppText>

        {data.months.map((monthPoint) => {
          const hasLoanJump = monthPoint.milestones.some(
            (m) => m.type === "loan_completion",
          );
          return (
            <TouchableOpacity
              key={monthPoint.month}
              onPress={() => onInspectMonth(monthPoint)}
              style={[styles.monthRow, { borderBottomColor: colors.border }]}
              activeOpacity={0.75}
            >
              <View style={{ flex: 1, paddingRight: 8 }}>
                <View style={styles.monthTitleRow}>
                  <AppText variant="caption" weight="bold" color="textPrimary">
                    {formatForecastMonthKey(monthPoint.month)}
                  </AppText>
                  {monthPoint.hasCashShortage ? (
                    <View
                      style={[
                        styles.miniPill,
                        {
                          backgroundColor: `${colors.danger}1E`,
                          borderRadius: radius.full,
                        },
                      ]}
                    >
                      <AppText variant="label" weight="bold" color="danger">
                        Shortage
                      </AppText>
                    </View>
                  ) : monthPoint.belowSafeBuffer ? (
                    <View
                      style={[
                        styles.miniPill,
                        {
                          backgroundColor: `${colors.warning}1E`,
                          borderRadius: radius.full,
                        },
                      ]}
                    >
                      <AppText variant="label" weight="bold" color="warning">
                        Low Buffer
                      </AppText>
                    </View>
                  ) : null}
                  {hasLoanJump ? (
                    <View
                      style={[
                        styles.miniPill,
                        {
                          backgroundColor: `${colors.success}1E`,
                          borderRadius: radius.full,
                        },
                      ]}
                    >
                      <AppText variant="label" weight="bold" color="success">
                        Debt Paid
                      </AppText>
                    </View>
                  ) : null}
                </View>
                <AppText variant="label" color="textSecondary" style={{ marginTop: 2 }}>
                  Net flow {formatSignedGbpDelta(monthPoint.netCashflow)} · Debt{" "}
                  {formatGbp(monthPoint.closingDebtBalance)}
                </AppText>
              </View>

              <View style={styles.monthRight}>
                <AppText
                  variant="caption"
                  weight="bold"
                  color={
                    monthPoint.closingSpendableBalance < 0
                      ? "danger"
                      : "textPrimary"
                  }
                >
                  {formatGbp(monthPoint.closingSpendableBalance)}
                </AppText>
                <ChevronRight size={16} color={colors.textSecondary} />
              </View>
            </TouchableOpacity>
          );
        })}
      </AppCard>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 0,
  },
  rowCenter: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusBanner: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
    borderWidth: 1,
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
  jumpCard: {
    padding: 10,
    borderWidth: 1,
  },
  jumpHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  jumpBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  monthRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 54,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  monthTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    gap: 6,
  },
  miniPill: {
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  monthRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
});
