import React from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { AlertCircle, RefreshCw } from "lucide-react-native";
import {
  ForecastAssumptionMode,
  ForecastHorizonMonths,
  ForecastMonthPoint,
  ForecastResult,
  ForecastViewMode,
} from "../../services/forecast/forecast";
import {
  ForecastTrajectoryMetric,
  getAssumptionModeMeta,
  getMonthMetricValue,
} from "../../utils/forecastFormatting";
import { formatGbp } from "../../utils/formatters";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { ForecastTrajectoryCard } from "./ForecastTrajectoryCard";
import { ForecastMonthDetailModal } from "./ForecastMonthDetailModal";
import {
  ForecastMilestonesAndMonthsCard,
  ForecastSummaryBanner,
} from "./ForecastSummarySections";

interface ForecastViewProps {
  view: ForecastViewMode;
  horizonMonths: ForecastHorizonMonths;
  mode: ForecastAssumptionMode;
  selectedMetric: ForecastTrajectoryMetric;
  selectedMonth: ForecastMonthPoint | null;
  data: ForecastResult | null;
  isLoading: boolean;
  loadError: string | null;
  onSelectView: (view: ForecastViewMode) => void;
  onSelectHorizon: (months: ForecastHorizonMonths) => void;
  onSelectMode: (mode: ForecastAssumptionMode) => void;
  onSelectMetric: (metric: ForecastTrajectoryMetric) => void;
  onInspectMonth: (month: ForecastMonthPoint | null) => void;
  onRetry: () => void;
}

const HORIZON_OPTIONS: ForecastHorizonMonths[] = [3, 6, 12, 24];
const MODE_OPTIONS: ForecastAssumptionMode[] = [
  "optimistic",
  "expected",
  "conservative",
];

export const ForecastView = ({
  view,
  horizonMonths,
  mode,
  selectedMetric,
  selectedMonth,
  data,
  isLoading,
  loadError,
  onSelectView,
  onSelectHorizon,
  onSelectMode,
  onSelectMetric,
  onInspectMonth,
  onRetry,
}: ForecastViewProps) => {
  const { colors, spacing, radius } = useAppTheme();

  const assumptionMeta = getAssumptionModeMeta(mode);
  const chartSeries = data
    ? data.months.map((m) => getMonthMetricValue(m, selectedMetric))
    : [];
  const chartLabels = data ? data.months.map((m) => m.month) : [];
  const shortageIndices = data
    ? data.months
        .map((m, idx) => (m.hasCashShortage ? idx : -1))
        .filter((idx) => idx >= 0)
    : [];

  const metricColor =
    selectedMetric === "debt"
      ? colors.danger
      : selectedMetric === "savings"
        ? colors.success
        : colors.primary;

  const metricLabel =
    selectedMetric === "savings"
      ? "Savings"
      : selectedMetric === "debt"
        ? "Debt"
        : selectedMetric === "net_worth"
          ? "Net Worth"
          : "Spendable Balance";

  return (
    <View style={{ paddingHorizontal: spacing.md, paddingBottom: 48, gap: spacing.sm }}>
      {/* Personal vs Household Switcher */}
      <View
        style={[
          styles.segmentedBar,
          { backgroundColor: colors.surfaceMuted, borderRadius: radius.md },
        ]}
      >
        {(["personal", "household"] as ForecastViewMode[]).map((option) => {
          const isSelected = view === option;
          return (
            <TouchableOpacity
              key={option}
              onPress={() => onSelectView(option)}
              style={[
                styles.segmentButton,
                isSelected && {
                  backgroundColor: colors.surface,
                  borderRadius: radius.sm,
                },
              ]}
              activeOpacity={0.8}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
            >
              <AppText
                variant="caption"
                weight="bold"
                color={isSelected ? "primary" : "textSecondary"}
              >
                {option === "personal" ? "Personal" : "Household"}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Horizon Selector: 3M | 6M | 12M | 24M */}
      <View style={styles.pillRow}>
        {HORIZON_OPTIONS.map((months) => {
          const isSelected = horizonMonths === months;
          return (
            <TouchableOpacity
              key={months}
              onPress={() => onSelectHorizon(months)}
              style={[
                styles.horizonPill,
                { borderRadius: radius.sm },
                isSelected
                  ? { backgroundColor: colors.primary, borderColor: colors.primary }
                  : { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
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
                {months}M
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Assumption Mode Selector: Optimistic | Expected | Conservative */}
      <View
        style={[
          styles.segmentedBar,
          { backgroundColor: colors.surfaceMuted, borderRadius: radius.md },
        ]}
      >
        {MODE_OPTIONS.map((option) => {
          const isSelected = mode === option;
          const meta = getAssumptionModeMeta(option);
          return (
            <TouchableOpacity
              key={option}
              onPress={() => onSelectMode(option)}
              style={[
                styles.segmentButton,
                isSelected && {
                  backgroundColor: colors.surface,
                  borderRadius: radius.sm,
                },
              ]}
              activeOpacity={0.8}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
            >
              <AppText
                variant="label"
                weight="bold"
                color={isSelected ? meta.tone : "textSecondary"}
              >
                {meta.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      <AppText variant="label" color="textSecondary" align="center">
        {assumptionMeta.shortNote}
        {data?.assumptions?.monthlyVariableBaseline
          ? ` · Variable baseline ${formatGbp(data.assumptions.monthlyVariableBaseline)}/mo`
          : ""}
      </AppText>

      {loadError ? (
        <AppCard
          variant="elevated"
          style={[
            styles.card,
            { borderColor: `${colors.danger}55`, borderWidth: 1 },
          ]}
        >
          <View style={styles.rowCenter}>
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

      {isLoading && !data ? (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: spacing.sm }}
          >
            Projecting your {horizonMonths}-month cash flow...
          </AppText>
        </View>
      ) : data ? (
        <View style={{ gap: spacing.sm }}>
          {isLoading ? (
            <View style={styles.updatingRow}>
              <RefreshCw size={13} color={colors.primary} />
              <AppText variant="label" color="textSecondary" style={{ marginLeft: 6 }}>
                Updating projection...
              </AppText>
            </View>
          ) : null}

          <ForecastSummaryBanner data={data} />

          <ForecastTrajectoryCard
            title={`${horizonMonths}-Month Trajectory`}
            monthLabels={chartLabels}
            primaryValues={chartSeries}
            primaryLabel={metricLabel}
            primaryColor={metricColor}
            referenceValue={
              selectedMetric === "spendable" && data.minimumSafeBuffer > 0
                ? data.minimumSafeBuffer
                : null
            }
            referenceLabel={
              selectedMetric === "spendable" && data.minimumSafeBuffer > 0
                ? `Safe Buffer (${formatGbp(data.minimumSafeBuffer)})`
                : undefined
            }
            shortageIndices={
              selectedMetric === "spendable" ? shortageIndices : []
            }
            selectedMetric={selectedMetric}
            onSelectMetric={onSelectMetric}
          />

          <ForecastMilestonesAndMonthsCard
            data={data}
            onInspectMonth={onInspectMonth}
          />
        </View>
      ) : null}

      <ForecastMonthDetailModal
        month={selectedMonth}
        minimumSafeBuffer={data?.minimumSafeBuffer ?? 0}
        onClose={() => onInspectMonth(null)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  segmentedBar: {
    flexDirection: "row",
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
  },
  pillRow: {
    flexDirection: "row",
    gap: 8,
  },
  horizonPill: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  card: {
    marginVertical: 0,
  },
  rowCenter: {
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
  },
});
