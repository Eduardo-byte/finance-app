import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import {
  Edit2,
  ArrowUpRight,
  ArrowDownLeft,
  CheckCircle2,
  History,
} from "lucide-react-native";
import { useAppTheme } from "../../theme";
import {
  SavingContributionRecord,
  SavingGoalRecord,
  SavingsGoalResilienceItem,
  SavingsService,
} from "../../services/savings/savings";
import {
  computeGoalProgress,
  formatGoalTypeLabel,
  formatWithdrawalReasonLabel,
  resolveMonthlyContribution,
} from "../../utils/savingsMetrics";
import { formatGbp, formatShortDateUtc } from "../../utils/formatters";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppBadge } from "../ui/AppBadge";
import { AppProgressBar } from "../ui/AppProgressBar";

interface SavingGoalCardProps {
  goal: SavingGoalRecord;
  resilienceItem?: SavingsGoalResilienceItem;
  onEdit: () => void;
  onContribute: () => void;
  onWithdraw: () => void;
}

export const SavingGoalCard = ({
  goal,
  resilienceItem,
  onEdit,
  onContribute,
  onWithdraw,
}: SavingGoalCardProps) => {
  const { colors, spacing, radius } = useAppTheme();

  const [showHistory, setShowHistory] = useState(false);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [historyItems, setHistoryItems] = useState<SavingContributionRecord[]>(
    [],
  );
  const [historyError, setHistoryError] = useState<string | null>(null);

  const progress = computeGoalProgress(goal.current_amount, goal.target_amount);
  const monthlyTarget = resolveMonthlyContribution(goal);
  const priority = goal.priority ?? resilienceItem?.priority ?? 3;
  const barColor = progress.achieved
    ? colors.success
    : goal.color || colors.primary;

  const handleToggleHistory = async () => {
    if (showHistory) {
      setShowHistory(false);
      return;
    }
    setShowHistory(true);
    setHistoryLoading(true);
    setHistoryError(null);
    try {
      const records = await SavingsService.getContributions(goal.id);
      setHistoryItems(Array.isArray(records) ? records : []);
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "Couldn't load contribution history.";
      setHistoryError(message);
    } finally {
      setHistoryLoading(false);
    }
  };

  return (
    <AppCard
      variant="elevated"
      accentBorder={progress.achieved ? "success" : "primary"}
      style={styles.card}
    >
      <View style={styles.cardHeader}>
        <View style={styles.titleRow}>
          <View
            style={[
              styles.colorDot,
              { backgroundColor: goal.color || colors.primary },
            ]}
          />
          <AppText
            variant="cardTitle"
            weight="bold"
            numberOfLines={1}
            style={{ flex: 1 }}
          >
            {goal.name}
          </AppText>
        </View>
        <TouchableOpacity
          onPress={onEdit}
          style={{ padding: 4 }}
          accessibilityRole="button"
          accessibilityLabel={`Edit ${goal.name}`}
        >
          <Edit2 size={16} color={colors.textSecondary} />
        </TouchableOpacity>
      </View>

      <View style={[styles.badgeRow, { marginBottom: spacing.sm }]}>
        <AppBadge
          label={formatGoalTypeLabel(goal.goal_type)}
          variant="neutral"
        />
        {goal.is_protected ? (
          <AppBadge label="Protected" variant="primary" />
        ) : null}
        {goal.is_shared ? <AppBadge label="Shared" variant="success" /> : null}
        <AppBadge label={`P${priority}`} variant="neutral" />
        {monthlyTarget > 0 ? (
          <AppBadge
            label={`${formatGbp(monthlyTarget, { decimals: 0 })}/mo`}
            variant="neutral"
          />
        ) : null}
      </View>

      <View style={styles.pricingRow}>
        <View>
          <AppText variant="caption" color="textSecondary">
            Saved / Target
          </AppText>
          <AppText variant="body" weight="bold">
            {formatGbp(progress.current)}{" "}
            <AppText variant="caption" color="textSecondary">
              of {formatGbp(progress.target)}
            </AppText>
          </AppText>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <AppText variant="caption" color="textSecondary">
            Progress
          </AppText>
          <AppText
            variant="body"
            weight="bold"
            color={progress.achieved ? "success" : "primary"}
          >
            {progress.percent}%
          </AppText>
        </View>
      </View>

      {/* Positive non-danger progress bar (never turns red at 90%+) */}
      <AppProgressBar
        progress={progress.ratio}
        color={barColor}
        height={8}
        style={{ marginVertical: spacing.xs }}
      />

      <View style={styles.metaFooter}>
        {progress.achieved ? (
          <View style={styles.achievedRow}>
            <CheckCircle2 size={14} color={colors.success} />
            <AppText
              variant="caption"
              weight="semibold"
              color="success"
              style={{ marginLeft: 5 }}
            >
              Goal achieved
            </AppText>
          </View>
        ) : (
          <AppText variant="caption" color="textSecondary">
            {formatGbp(progress.remaining)} left
            {resilienceItem?.estimatedMonthsToTarget
              ? ` • ~${resilienceItem.estimatedMonthsToTarget} mo`
              : ""}
            {goal.target_date
              ? ` • Target ${formatShortDateUtc(goal.target_date)}`
              : ""}
          </AppText>
        )}
      </View>

      {/* Action Buttons */}
      <View
        style={[
          styles.actionsRow,
          {
            marginTop: spacing.sm,
            paddingTop: spacing.sm,
            borderTopColor: colors.border,
          },
        ]}
      >
        <TouchableOpacity
          onPress={onContribute}
          style={[
            styles.actionButton,
            {
              backgroundColor: colors.primary,
              borderRadius: radius.md,
            },
          ]}
          activeOpacity={0.75}
        >
          <ArrowUpRight size={14} color="#FFFFFF" />
          <AppText
            variant="caption"
            weight="semibold"
            color="white"
            style={{ marginLeft: 4 }}
          >
            Contribute
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onWithdraw}
          style={[
            styles.actionButton,
            {
              backgroundColor: colors.surfaceMuted,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: radius.md,
            },
          ]}
          activeOpacity={0.75}
        >
          <ArrowDownLeft size={14} color={colors.textPrimary} />
          <AppText
            variant="caption"
            weight="semibold"
            color="textPrimary"
            style={{ marginLeft: 4 }}
          >
            Withdraw
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleToggleHistory}
          style={[
            styles.historyButton,
            {
              backgroundColor: colors.surfaceMuted,
              borderRadius: radius.md,
            },
          ]}
          activeOpacity={0.75}
          accessibilityRole="button"
          accessibilityLabel={`Toggle transfer history for ${goal.name}`}
        >
          <History size={14} color={colors.primary} />
        </TouchableOpacity>
      </View>

      {/* Lazy-Loaded Contribution History */}
      {showHistory && (
        <View
          style={[
            styles.historyPanel,
            {
              marginTop: spacing.sm,
              paddingTop: spacing.sm,
              borderTopColor: colors.border,
            },
          ]}
        >
          <AppText
            variant="label"
            weight="bold"
            color="textSecondary"
            style={{ marginBottom: 6 }}
          >
            RECENT TRANSFERS
          </AppText>
          {historyLoading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : historyError ? (
            <AppText variant="caption" color="danger">
              {historyError}
            </AppText>
          ) : historyItems.length > 0 ? (
            historyItems.slice(0, 5).map((entry) => {
              const amountMajor =
                entry.amount !== undefined
                  ? entry.amount
                  : entry.amount_minor / 100;
              const isDeposit = amountMajor >= 0;
              return (
                <View key={entry.id} style={styles.historyRow}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <AppText variant="caption" weight="medium" numberOfLines={1}>
                      {entry.note ||
                        formatWithdrawalReasonLabel(entry.reason_kind)}
                    </AppText>
                    <AppText variant="label" color="textSecondary">
                      {formatShortDateUtc(entry.created_at)}
                    </AppText>
                  </View>
                  <AppText
                    variant="caption"
                    weight="bold"
                    color={isDeposit ? "success" : "warning"}
                  >
                    {formatGbp(amountMajor, { showSign: true })}
                  </AppText>
                </View>
              );
            })
          ) : (
            <AppText variant="caption" color="textSecondary">
              No transfers logged for this goal yet.
            </AppText>
          )}
        </View>
      )}
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    paddingRight: 8,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  pricingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 6,
  },
  metaFooter: {
    marginTop: 2,
  },
  achievedRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    borderTopWidth: 1,
  },
  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  historyButton: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  historyPanel: {
    borderTopWidth: 1,
  },
  historyRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 4,
  },
});
