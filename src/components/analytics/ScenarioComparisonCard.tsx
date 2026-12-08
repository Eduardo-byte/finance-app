import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import {
  AlertTriangle,
  CalendarPlus,
  CheckCircle2,
  Info,
  ShieldCheck,
} from "lucide-react-native";
import {
  FinancialScenarioRecord,
  ScenarioSimulationResult,
} from "../../services/scenarios/scenarios";
import { formatSignedGbpDelta } from "../../utils/forecastFormatting";
import { formatGbp, formatShortDateUtc } from "../../utils/formatters";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { ForecastTrajectoryCard } from "./ForecastTrajectoryCard";

interface ScenarioComparisonCardProps {
  simulation: ScenarioSimulationResult;
  savedScenario: FinancialScenarioRecord | null;
  onRequestConvert: (scenario: FinancialScenarioRecord) => void;
}

type OverlayMetric = "spendable" | "net_worth";

export const ScenarioComparisonCard = ({
  simulation,
  savedScenario,
  onRequestConvert,
}: ScenarioComparisonCardProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const [overlayMetric, setOverlayMetric] =
    useState<OverlayMetric>("spendable");

  const { comparison, baseline, scenario } = simulation;
  const monthLabels = baseline.months.map((m) => m.month);

  const baselineSeries = baseline.months.map((m) =>
    overlayMetric === "net_worth"
      ? m.netFinancialPosition
      : m.closingSpendableBalance,
  );
  const scenarioSeries = scenario.months.map((m) =>
    overlayMetric === "net_worth"
      ? m.netFinancialPosition
      : m.closingSpendableBalance,
  );
  const shortageIndices =
    overlayMetric === "spendable"
      ? scenario.months
          .map((m, idx) => (m.hasCashShortage ? idx : -1))
          .filter((idx) => idx >= 0)
      : [];

  const canConvert = Boolean(
    savedScenario &&
      !savedScenario.converted_at &&
      simulation.convertibleActionsPreview.length > 0,
  );

  const deltaTiles = [
    {
      label: "Ending Balance Impact",
      value: comparison.endingSpendableDelta,
      goodWhenPositive: true,
    },
    {
      label: "Ending Savings Impact",
      value: comparison.endingSavingsDelta,
      goodWhenPositive: true,
    },
    {
      label: "Ending Debt Impact",
      value: comparison.endingDebtDelta,
      goodWhenPositive: false,
    },
    {
      label: "Net Worth Impact",
      value: comparison.endingNetFinancialPositionDelta,
      goodWhenPositive: true,
    },
    {
      label: "Avg Monthly Disposable",
      value: comparison.averageMonthlyDisposableDelta,
      goodWhenPositive: true,
    },
    {
      label: "Lowest Balance Change",
      value: comparison.lowestBalanceDelta,
      goodWhenPositive: true,
    },
  ];

  return (
    <View style={{ gap: spacing.sm }}>
      <AppCard variant="elevated" style={styles.card}>
        <View style={styles.titleRow}>
          <View style={{ flex: 1 }}>
            <AppText variant="cardTitle" weight="bold">
              {simulation.scenarioName} vs Baseline
            </AppText>
            <AppText variant="label" color="textSecondary" style={{ marginTop: 2 }}>
              {simulation.monthsCount}-month isolated comparison ({simulation.mode} mode)
            </AppText>
          </View>
        </View>

        {/* Isolation Guarantee Strip */}
        <View
          style={[
            styles.infoStrip,
            {
              backgroundColor: `${colors.primary}10`,
              borderColor: `${colors.primary}35`,
              borderRadius: radius.sm,
            },
          ]}
        >
          <ShieldCheck size={16} color={colors.primary} />
          <AppText
            variant="label"
            color="textPrimary"
            style={{ flex: 1, marginLeft: 8 }}
          >
            Isolated What-If preview — none of your real accounts, debts,
            budgets, or calendar events have been changed.
          </AppText>
        </View>

        {/* Cash Shortage Impact Banner */}
        {comparison.introducesNewCashShortage ? (
          <View
            style={[
              styles.infoStrip,
              {
                backgroundColor: `${colors.danger}14`,
                borderColor: `${colors.danger}45`,
                borderRadius: radius.sm,
                marginTop: 8,
              },
            ]}
          >
            <AlertTriangle size={16} color={colors.danger} />
            <AppText
              variant="label"
              weight="semibold"
              color="danger"
              style={{ flex: 1, marginLeft: 8 }}
            >
              Introduces a new cash shortage
              {comparison.firstNewShortageDate
                ? ` starting ${formatShortDateUtc(comparison.firstNewShortageDate)}`
                : ""}
              . Lowest balance drops to {formatGbp(comparison.lowestBalanceScenario)}.
            </AppText>
          </View>
        ) : comparison.resolvesCashShortage ? (
          <View
            style={[
              styles.infoStrip,
              {
                backgroundColor: `${colors.success}14`,
                borderColor: `${colors.success}45`,
                borderRadius: radius.sm,
                marginTop: 8,
              },
            ]}
          >
            <CheckCircle2 size={16} color={colors.success} />
            <AppText
              variant="label"
              weight="semibold"
              color="success"
              style={{ flex: 1, marginLeft: 8 }}
            >
              Resolves baseline cash shortages across the {simulation.monthsCount}-month
              horizon.
            </AppText>
          </View>
        ) : (
          <View
            style={[
              styles.infoStrip,
              {
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.border,
                borderRadius: radius.sm,
                marginTop: 8,
              },
            ]}
          >
            <CheckCircle2 size={16} color={colors.success} />
            <AppText
              variant="label"
              color="textSecondary"
              style={{ flex: 1, marginLeft: 8 }}
            >
              No new cash shortages introduced · Lowest balance{" "}
              {formatGbp(comparison.lowestBalanceScenario)} (baseline{" "}
              {formatGbp(comparison.lowestBalanceBaseline)}).
            </AppText>
          </View>
        )}

        {/* Side-by-Side Delta KPI Grid */}
        <View style={styles.deltaGrid}>
          {deltaTiles.map((tile) => {
            const isNeutral = Math.abs(tile.value) < 0.005;
            const isFavorable = tile.goodWhenPositive
              ? tile.value > 0
              : tile.value < 0;
            const tone = isNeutral
              ? "textPrimary"
              : isFavorable
                ? "success"
                : "danger";

            return (
              <View
                key={tile.label}
                style={[
                  styles.deltaTile,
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
                  variant="caption"
                  weight="bold"
                  color={tone}
                  style={{ marginTop: 3 }}
                >
                  {formatSignedGbpDelta(tile.value)}
                </AppText>
              </View>
            );
          })}
        </View>
      </AppCard>

      {/* Baseline vs Scenario Trajectory Overlay */}
      <View>
        <View
          style={[
            styles.overlayToggle,
            { backgroundColor: colors.surfaceMuted, borderRadius: radius.md },
          ]}
        >
          {(
            [
              { id: "spendable", label: "Spendable Balance" },
              { id: "net_worth", label: "Net Worth" },
            ] as { id: OverlayMetric; label: string }[]
          ).map((option) => {
            const selected = overlayMetric === option.id;
            return (
              <TouchableOpacity
                key={option.id}
                onPress={() => setOverlayMetric(option.id)}
                style={[
                  styles.overlayButton,
                  selected && {
                    backgroundColor: colors.surface,
                    borderRadius: radius.sm,
                  },
                ]}
                activeOpacity={0.8}
              >
                <AppText
                  variant="label"
                  weight="bold"
                  color={selected ? "primary" : "textSecondary"}
                >
                  {option.label}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </View>

        <ForecastTrajectoryCard
          title="Scenario vs Baseline Curve"
          monthLabels={monthLabels}
          primaryValues={scenarioSeries}
          primaryLabel={simulation.scenarioName}
          primaryColor={
            comparison.introducesNewCashShortage ? colors.danger : colors.primary
          }
          secondaryValues={baselineSeries}
          secondaryLabel="Baseline"
          shortageIndices={shortageIndices}
        />
      </View>

      {/* Unconfirmed Assumptions & Convertible Actions */}
      <AppCard variant="elevated" style={styles.card}>
        <View style={styles.sectionHeader}>
          <Info size={16} color={colors.warning} />
          <AppText
            variant="caption"
            weight="bold"
            style={{ marginLeft: 6 }}
          >
            Unconfirmed Assumptions
          </AppText>
        </View>
        <View style={{ gap: 6, marginTop: 6 }}>
          {simulation.unconfirmedAssumptions.map((note, idx) => (
            <AppText key={`assumption-${idx}`} variant="label" color="textSecondary">
              • {note}
            </AppText>
          ))}
        </View>

        {savedScenario?.converted_at ? (
          <View
            style={[
              styles.convertedBanner,
              {
                backgroundColor: `${colors.success}14`,
                borderColor: `${colors.success}40`,
                borderRadius: radius.sm,
              },
            ]}
          >
            <CheckCircle2 size={16} color={colors.success} />
            <AppText
              variant="caption"
              weight="semibold"
              color="success"
              style={{ flex: 1, marginLeft: 8 }}
            >
              Already converted to planned events on{" "}
              {formatShortDateUtc(savedScenario.converted_at)}.
            </AppText>
          </View>
        ) : canConvert && savedScenario ? (
          <View style={{ marginTop: spacing.md, gap: 8 }}>
            <View style={styles.sectionHeader}>
              <CalendarPlus size={16} color={colors.primary} />
              <AppText variant="caption" weight="bold" style={{ marginLeft: 6 }}>
                Ready to add to your real schedule ({simulation.convertibleActionsPreview.length}{" "}
                {simulation.convertibleActionsPreview.length === 1 ? "item" : "items"})
              </AppText>
            </View>
            <AppButton
              title="Convert to Planned Events"
              variant="primary"
              onPress={() => onRequestConvert(savedScenario)}
            />
          </View>
        ) : !savedScenario ? (
          <AppText
            variant="label"
            color="textSecondary"
            style={{ marginTop: spacing.sm }}
          >
            Save this scenario if you want to keep it or convert it into real
            Planned Events later.
          </AppText>
        ) : (
          <AppText
            variant="label"
            color="textSecondary"
            style={{ marginTop: spacing.sm }}
          >
            This scenario models ongoing rate or transfer adjustments and does
            not generate one-off planned events to convert.
          </AppText>
        )}
      </AppCard>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 0,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  infoStrip: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 10,
    borderWidth: 1,
  },
  deltaGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 12,
  },
  deltaTile: {
    width: "48%",
    padding: 10,
  },
  overlayToggle: {
    flexDirection: "row",
    padding: 4,
    marginBottom: 8,
  },
  overlayButton: {
    flex: 1,
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  convertedBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderWidth: 1,
    marginTop: 12,
  },
});
