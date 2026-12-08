import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { Flame, CheckCircle, AlertTriangle } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { BudgetRecord } from "../../services/budgets/budgets";
import {
  BudgetUsageSummary,
  formatShortMonthYear,
  getBudgetCategoryName,
} from "../../utils/budgetMetrics";
import { formatGbp } from "../../utils/formatters";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppBadge } from "../ui/AppBadge";
import { AppProgressBar } from "../ui/AppProgressBar";

interface BudgetCardItemProps {
  budget: BudgetRecord;
  usage: BudgetUsageSummary;
  selectedMonth: number;
  selectedYear: number;
  onPress: () => void;
}

export const BudgetCardItem = ({
  budget,
  usage,
  selectedMonth,
  selectedYear,
  onPress,
}: BudgetCardItemProps) => {
  const { colors, spacing } = useAppTheme();

  const badgeVariant: "success" | "warning" | "danger" =
    usage.status === "over_budget"
      ? "danger"
      : usage.status === "near_limit"
        ? "warning"
        : "success";

  const statusLabel =
    usage.status === "over_budget"
      ? "Over Budget"
      : usage.status === "near_limit"
        ? "Near Limit"
        : "On Track";

  const statusIcon =
    usage.status === "over_budget" ? (
      <Flame size={15} color={colors.danger} />
    ) : usage.status === "near_limit" ? (
      <AlertTriangle size={15} color={colors.warning} />
    ) : (
      <CheckCircle size={15} color={colors.success} />
    );

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <AppCard
        variant="elevated"
        accentBorder={badgeVariant}
        style={styles.card}
      >
        <View style={styles.cardHeader}>
          <AppText
            variant="cardTitle"
            weight="bold"
            style={{ flex: 1, paddingRight: 8 }}
            numberOfLines={1}
          >
            {getBudgetCategoryName(budget)}
          </AppText>
          <View style={styles.statusRow}>
            {statusIcon}
            <AppText
              variant="caption"
              weight="bold"
              color={badgeVariant}
              style={{ marginLeft: 4 }}
            >
              {statusLabel}
            </AppText>
          </View>
        </View>

        <View style={[styles.badgeRow, { marginBottom: spacing.sm }]}>
          <AppBadge
            label={formatShortMonthYear(
              budget.month || selectedMonth,
              budget.year || selectedYear,
            )}
            variant="neutral"
          />
          <AppBadge
            label={budget.is_shared ? "Shared" : "Personal"}
            variant={budget.is_shared ? "primary" : "neutral"}
          />
          <AppBadge
            label={budget.expense_kind === "fixed" ? "Fixed" : "Variable"}
            variant="neutral"
          />
        </View>

        <View style={styles.pricingRow}>
          <View>
            <AppText variant="caption" color="textSecondary">
              Spent / Limit
            </AppText>
            <AppText variant="body" weight="bold">
              {formatGbp(usage.spent)}{" "}
              <AppText variant="caption" color="textSecondary">
                of {formatGbp(budget.amount)}
              </AppText>
            </AppText>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <AppText variant="caption" color="textSecondary">
              Remaining
            </AppText>
            <AppText
              variant="body"
              weight="bold"
              color={usage.remaining >= 0 ? "success" : "danger"}
            >
              {formatGbp(usage.remaining)}
            </AppText>
          </View>
        </View>

        <AppProgressBar
          progress={usage.progress}
          autoColor
          style={{ marginVertical: spacing.xs }}
        />

        <AppText variant="caption" color="textSecondary">
          {usage.transactionCount}{" "}
          {usage.transactionCount === 1 ? "transaction" : "transactions"} in{" "}
          {formatShortMonthYear(selectedMonth, selectedYear)}
        </AppText>
      </AppCard>
    </TouchableOpacity>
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
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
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
    marginBottom: 8,
  },
});
