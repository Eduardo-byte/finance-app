import React from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import {
  AlertCircle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  RefreshCw,
} from "lucide-react-native";
import {
  AnalyticsCycleMode,
  AnalyticsFilterMode,
  AnalyticsV2Response,
} from "../../services/analytics/analytics";
import {
  formatAnalyticsMonthLabel,
  formatExclusivePeriodWindow,
  isSameCalendarMonth,
} from "../../utils/analyticsFormatting";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { PageAiInsight } from "../../ai/components/PageAiInsight";
import { AnalyticsCashFlowCard } from "./AnalyticsCashFlowCard";
import { AnalyticsSplitBreakdownCard } from "./AnalyticsSplitBreakdownCard";
import { AnalyticsCategoryChartCard } from "./AnalyticsCategoryChartCard";
import { AnalyticsMerchantsAndInsightsCard } from "./AnalyticsMerchantsAndInsightsCard";

interface SpendingAnalyticsViewProps {
  selectedMonthDate: Date;
  activeFilter: AnalyticsFilterMode;
  cycleMode: AnalyticsCycleMode;
  paydayDay: number | null;
  data: AnalyticsV2Response | null;
  isLoading: boolean;
  loadError: string | null;
  onSelectFilter: (filter: AnalyticsFilterMode) => void;
  onSelectCycleMode: (mode: AnalyticsCycleMode) => void;
  onStepMonth: (offset: number) => void;
  onResetToCurrentMonth: () => void;
  onRetry: () => void;
}

const SCOPE_OPTIONS: { value: AnalyticsFilterMode; label: string }[] = [
  { value: "combined", label: "Combined" },
  { value: "my_share", label: "My Share" },
  { value: "household", label: "Household" },
];

const CYCLE_OPTIONS: { value: AnalyticsCycleMode; label: string }[] = [
  { value: "calendar", label: "Calendar Month" },
  { value: "payday", label: "Payday Cycle" },
];

export const SpendingAnalyticsView = ({
  selectedMonthDate,
  activeFilter,
  cycleMode,
  paydayDay,
  data,
  isLoading,
  loadError,
  onSelectFilter,
  onSelectCycleMode,
  onStepMonth,
  onResetToCurrentMonth,
  onRetry,
}: SpendingAnalyticsViewProps) => {
  const { colors, spacing, radius } = useAppTheme();

  const today = new Date();
  const showResetToday =
    cycleMode === "calendar" && !isSameCalendarMonth(selectedMonthDate, today);

  const periodWindowLabel = formatExclusivePeriodWindow(
    data?.period?.startDate,
    data?.period?.endDate,
  );

  return (
    <View style={{ paddingHorizontal: spacing.md, paddingBottom: 48, gap: spacing.sm }}>
      {/* Cycle Mode Switcher: Calendar vs Payday */}
      <View
        style={[
          styles.cycleSwitcher,
          {
            backgroundColor: colors.surfaceMuted,
            borderRadius: radius.md,
          },
        ]}
      >
        {CYCLE_OPTIONS.map((option) => {
          const isSelected = cycleMode === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              onPress={() => onSelectCycleMode(option.value)}
              style={[
                styles.cycleButton,
                isSelected && {
                  backgroundColor: colors.surface,
                  borderRadius: radius.sm,
                },
              ]}
              activeOpacity={0.8}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
            >
              {option.value === "calendar" ? (
                <Calendar
                  size={15}
                  color={isSelected ? colors.primary : colors.textSecondary}
                />
              ) : (
                <Clock
                  size={15}
                  color={isSelected ? colors.primary : colors.textSecondary}
                />
              )}
              <AppText
                variant="caption"
                weight="bold"
                color={isSelected ? "primary" : "textSecondary"}
                style={{ marginLeft: 6 }}
              >
                {option.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Period Bar: Month Stepper (Calendar) OR Active Payday Window (Payday) */}
      {cycleMode === "calendar" ? (
        <View
          style={[
            styles.monthSelectorRow,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.md,
            },
          ]}
        >
          <TouchableOpacity
            onPress={() => onStepMonth(-1)}
            style={styles.chevronButton}
            accessibilityLabel="Previous month"
            activeOpacity={0.7}
          >
            <ChevronLeft size={22} color={colors.textPrimary} />
          </TouchableOpacity>

          <View style={styles.monthCenter}>
            <AppText variant="cardTitle" weight="bold" align="center">
              {formatAnalyticsMonthLabel(selectedMonthDate)}
            </AppText>
            <View style={styles.periodMetaRow}>
              {periodWindowLabel ? (
                <AppText variant="label" color="textSecondary">
                  {periodWindowLabel}
                </AppText>
              ) : null}
              {showResetToday ? (
                <TouchableOpacity
                  onPress={onResetToCurrentMonth}
                  style={[
                    styles.todayChip,
                    {
                      backgroundColor: `${colors.primary}15`,
                      borderRadius: radius.full,
                    },
                  ]}
                  activeOpacity={0.75}
                >
                  <AppText variant="label" weight="semibold" color="primary">
                    This month
                  </AppText>
                </TouchableOpacity>
              ) : null}
            </View>
          </View>

          <TouchableOpacity
            onPress={() => onStepMonth(1)}
            style={styles.chevronButton}
            accessibilityLabel="Next month"
            activeOpacity={0.7}
          >
            <ChevronRight size={22} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>
      ) : (
        <View
          style={[
            styles.paydayBanner,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.md,
            },
          ]}
        >
          <Clock size={18} color={colors.primary} />
          <View style={{ flex: 1, marginLeft: spacing.sm }}>
            <AppText variant="caption" weight="bold" color="textPrimary">
              {periodWindowLabel || "Active Payday Cycle"}
            </AppText>
            <AppText variant="label" color="textSecondary" style={{ marginTop: 2 }}>
              {paydayDay
                ? `Active cycle anchored to your payday (day ${paydayDay} in Settings)`
                : "Active cycle based on your payday preference in Settings"}
            </AppText>
          </View>
        </View>
      )}

      {/* Scope Filter Switcher: Combined / My Share / Household */}
      <View style={styles.filterRow}>
        {SCOPE_OPTIONS.map((option) => {
          const isSelected = activeFilter === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              onPress={() => onSelectFilter(option.value)}
              style={[
                styles.filterButton,
                { borderRadius: radius.sm },
                isSelected
                  ? {
                      backgroundColor: colors.primary,
                      borderColor: colors.primary,
                    }
                  : {
                      backgroundColor: colors.surfaceMuted,
                      borderColor: colors.border,
                    },
              ]}
              activeOpacity={0.8}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
            >
              <AppText
                variant="caption"
                weight="bold"
                color={isSelected ? "white" : "textSecondary"}
              >
                {option.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Optional AI Page Insight */}
      <PageAiInsight type="analytics" />

      {/* Error Banner */}
      {loadError ? (
        <AppCard
          variant="elevated"
          style={[
            styles.errorCard,
            { borderColor: `${colors.danger}55`, borderWidth: 1 },
          ]}
        >
          <View style={styles.errorHeader}>
            <AlertCircle size={18} color={colors.danger} />
            <AppText
              variant="caption"
              color="textPrimary"
              style={{ flex: 1, marginLeft: spacing.sm }}
            >
              {loadError}
            </AppText>
          </View>
          <AppButton
            title="Retry"
            variant="outline"
            onPress={onRetry}
            style={{ marginTop: spacing.sm }}
          />
        </AppCard>
      ) : null}

      {/* Initial Loading State */}
      {isLoading && !data ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: spacing.sm }}
          >
            Loading your spending breakdown...
          </AppText>
        </View>
      ) : data ? (
        <View style={{ gap: spacing.sm }}>
          {isLoading ? (
            <View style={styles.updatingRow}>
              <RefreshCw size={13} color={colors.primary} />
              <AppText
                variant="label"
                color="textSecondary"
                style={{ marginLeft: 6 }}
              >
                Updating numbers...
              </AppText>
            </View>
          ) : null}

          <AnalyticsCashFlowCard data={data} />

          <AnalyticsSplitBreakdownCard
            fixedVsVariable={data.fixedVsVariable}
            essentialVsDiscretionary={data.essentialVsDiscretionary}
          />

          <AnalyticsCategoryChartCard
            byCategory={data.byCategory}
            byNature={data.byNature}
            totalExpense={data.summary.totalExpense}
          />

          <AnalyticsMerchantsAndInsightsCard
            topMerchants={data.topMerchants}
            insights={data.insights}
          />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  cycleSwitcher: {
    flexDirection: "row",
    padding: 4,
  },
  cycleButton: {
    flex: 1,
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  monthSelectorRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  chevronButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  monthCenter: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  periodMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 2,
  },
  todayChip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  paydayBanner: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    padding: 12,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
  },
  filterButton: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    paddingHorizontal: 8,
  },
  errorCard: {
    marginVertical: 0,
  },
  errorHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  loadingBox: {
    paddingVertical: 48,
    alignItems: "center",
    justifyContent: "center",
  },
  updatingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 2,
  },
});
