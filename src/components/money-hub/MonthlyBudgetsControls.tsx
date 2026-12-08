import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { ChevronLeft, ChevronRight } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import {
  BudgetsTotalsSummary,
  formatMonthYearLabel,
} from "../../utils/budgetMetrics";
import { formatGbp } from "../../utils/formatters";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppBadge } from "../ui/AppBadge";
import { AppProgressBar } from "../ui/AppProgressBar";

export type BudgetScopeFilter = "all" | "personal" | "shared";

interface MonthlyBudgetsControlsProps {
  selectedMonth: number;
  selectedYear: number;
  isCurrentPeriod: boolean;
  scopeFilter: BudgetScopeFilter;
  totals: BudgetsTotalsSummary;
  hasBudgets: boolean;
  onStepMonth: (delta: number) => void;
  onChangeScopeFilter: (next: BudgetScopeFilter) => void;
}

const SCOPE_FILTERS: { id: BudgetScopeFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "personal", label: "Personal" },
  { id: "shared", label: "Shared" },
];

export const MonthlyBudgetsControls = ({
  selectedMonth,
  selectedYear,
  isCurrentPeriod,
  scopeFilter,
  totals,
  hasBudgets,
  onStepMonth,
  onChangeScopeFilter,
}: MonthlyBudgetsControlsProps) => {
  const { colors, spacing, radius } = useAppTheme();

  return (
    <View>
      <View
        style={[
          styles.monthSwitcher,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.lg,
            marginBottom: spacing.sm,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => onStepMonth(-1)}
          style={styles.monthArrow}
          accessibilityRole="button"
          accessibilityLabel="Previous month"
        >
          <ChevronLeft size={20} color={colors.primary} />
        </TouchableOpacity>

        <View style={styles.monthCenter}>
          <AppText variant="cardTitle" weight="bold">
            {formatMonthYearLabel(selectedMonth, selectedYear)}
          </AppText>
          {isCurrentPeriod ? (
            <AppBadge
              label="Current"
              variant="primary"
              style={{ marginLeft: 8 }}
            />
          ) : null}
        </View>

        <TouchableOpacity
          onPress={() => onStepMonth(1)}
          style={styles.monthArrow}
          accessibilityRole="button"
          accessibilityLabel="Next month"
        >
          <ChevronRight size={20} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={[styles.filterRow, { marginBottom: spacing.sm }]}>
        {SCOPE_FILTERS.map((option) => {
          const active = scopeFilter === option.id;
          return (
            <TouchableOpacity
              key={option.id}
              onPress={() => onChangeScopeFilter(option.id)}
              style={[
                styles.filterPill,
                {
                  borderRadius: radius.full,
                  borderColor: active ? colors.primary : colors.border,
                  backgroundColor: active
                    ? colors.primary
                    : colors.surfaceMuted,
                },
              ]}
            >
              <AppText
                variant="caption"
                weight="semibold"
                color={active ? "white" : "textSecondary"}
              >
                {option.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {hasBudgets && (
        <AppCard
          variant="elevated"
          accentBorder={totals.overallProgress > 1 ? "danger" : "primary"}
          style={{ marginBottom: spacing.md }}
        >
          <View style={styles.summaryTopRow}>
            <View>
              <AppText variant="label" weight="bold" color="textSecondary">
                UNIFIED ALLOCATION
              </AppText>
              <AppText variant="cardTitle" weight="bold" style={{ marginTop: 2 }}>
                {formatGbp(totals.totalSpent)} of{" "}
                {formatGbp(totals.totalBudgeted)}
              </AppText>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <AppText variant="label" color="textSecondary">
                Remaining
              </AppText>
              <AppText
                variant="cardTitle"
                weight="bold"
                color={totals.totalRemaining < 0 ? "danger" : "success"}
              >
                {formatGbp(totals.totalRemaining)}
              </AppText>
            </View>
          </View>
          <AppProgressBar
            progress={totals.overallProgress}
            autoColor
            height={8}
            style={{ marginTop: spacing.sm }}
          />
        </AppCard>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  monthSwitcher: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
  monthArrow: {
    padding: 6,
  },
  monthCenter: {
    flexDirection: "row",
    alignItems: "center",
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
  },
  filterPill: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderWidth: 1,
  },
  summaryTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
});
