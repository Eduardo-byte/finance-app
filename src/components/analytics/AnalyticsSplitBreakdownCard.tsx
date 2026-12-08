import React from "react";
import { View, StyleSheet } from "react-native";
import { Layers } from "lucide-react-native";
import { AnalyticsV2Response } from "../../services/analytics/analytics";
import { formatPercentShare } from "../../utils/analyticsFormatting";
import { formatGbp } from "../../utils/formatters";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";

interface AnalyticsSplitBreakdownCardProps {
  fixedVsVariable: AnalyticsV2Response["fixedVsVariable"];
  essentialVsDiscretionary: AnalyticsV2Response["essentialVsDiscretionary"];
}

interface DualSplitRowProps {
  title: string;
  leftLabel: string;
  leftAmount: number;
  leftPercent: number;
  leftColor: string;
  rightLabel: string;
  rightAmount: number;
  rightPercent: number;
  rightColor: string;
}

const DualSplitRow = ({
  title,
  leftLabel,
  leftAmount,
  leftPercent,
  leftColor,
  rightLabel,
  rightAmount,
  rightPercent,
  rightColor,
}: DualSplitRowProps) => {
  const { colors, radius } = useAppTheme();
  const clampedLeft = Math.min(100, Math.max(0, leftPercent));
  const clampedRight = Math.min(100 - clampedLeft, Math.max(0, rightPercent));

  return (
    <View style={styles.splitSection}>
      <AppText variant="caption" weight="bold" color="textPrimary">
        {title}
      </AppText>

      <View
        style={[
          styles.barTrack,
          {
            backgroundColor: colors.surfaceMuted,
            borderRadius: radius.full,
          },
        ]}
      >
        {clampedLeft > 0 && (
          <View
            style={[
              styles.barSegment,
              {
                width: `${clampedLeft}%`,
                backgroundColor: leftColor,
              },
            ]}
          />
        )}
        {clampedRight > 0 && (
          <View
            style={[
              styles.barSegment,
              {
                width: `${clampedRight}%`,
                backgroundColor: rightColor,
              },
            ]}
          />
        )}
      </View>

      <View style={styles.legendPair}>
        <View style={styles.legendSide}>
          <View style={styles.dotLabelRow}>
            <View style={[styles.dot, { backgroundColor: leftColor }]} />
            <AppText variant="caption" weight="semibold" color="textPrimary">
              {leftLabel}
            </AppText>
          </View>
          <AppText variant="label" color="textSecondary">
            {formatGbp(leftAmount)} ({formatPercentShare(leftPercent)})
          </AppText>
        </View>

        <View style={[styles.legendSide, { alignItems: "flex-end" }]}>
          <View style={styles.dotLabelRow}>
            <View style={[styles.dot, { backgroundColor: rightColor }]} />
            <AppText variant="caption" weight="semibold" color="textPrimary">
              {rightLabel}
            </AppText>
          </View>
          <AppText variant="label" color="textSecondary">
            {formatGbp(rightAmount)} ({formatPercentShare(rightPercent)})
          </AppText>
        </View>
      </View>
    </View>
  );
};

export const AnalyticsSplitBreakdownCard = ({
  fixedVsVariable,
  essentialVsDiscretionary,
}: AnalyticsSplitBreakdownCardProps) => {
  const { colors, spacing } = useAppTheme();
  const hasSpending =
    fixedVsVariable.fixedMinor + fixedVsVariable.variableMinor > 0 ||
    essentialVsDiscretionary.essentialMinor +
      essentialVsDiscretionary.discretionaryMinor >
      0;

  return (
    <AppCard variant="elevated" style={styles.card}>
      <View style={styles.headerRow}>
        <Layers size={17} color={colors.primary} />
        <AppText
          variant="cardTitle"
          weight="bold"
          style={{ marginLeft: spacing.xs + 2 }}
        >
          Spending Mix
        </AppText>
      </View>

      {hasSpending ? (
        <View style={{ gap: spacing.md }}>
          <DualSplitRow
            title="Fixed vs Variable"
            leftLabel="Fixed"
            leftAmount={fixedVsVariable.fixed}
            leftPercent={fixedVsVariable.fixedPercent}
            leftColor={colors.primary}
            rightLabel="Variable"
            rightAmount={fixedVsVariable.variable}
            rightPercent={fixedVsVariable.variablePercent}
            rightColor={colors.accent}
          />
          <View
            style={[
              styles.divider,
              { backgroundColor: colors.border },
            ]}
          />
          <DualSplitRow
            title="Essential vs Discretionary"
            leftLabel="Essential"
            leftAmount={essentialVsDiscretionary.essential}
            leftPercent={essentialVsDiscretionary.essentialPercent}
            leftColor={colors.success}
            rightLabel="Discretionary"
            rightAmount={essentialVsDiscretionary.discretionary}
            rightPercent={essentialVsDiscretionary.discretionaryPercent}
            rightColor={colors.warning}
          />
        </View>
      ) : (
        <AppText variant="caption" color="textSecondary">
          Add expenses in this period to see your Fixed vs Variable and
          Essential vs Discretionary mix.
        </AppText>
      )}
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 0,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  splitSection: {
    gap: 8,
  },
  barTrack: {
    height: 10,
    width: "100%",
    flexDirection: "row",
    overflow: "hidden",
  },
  barSegment: {
    height: "100%",
  },
  legendPair: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  legendSide: {
    flex: 1,
    gap: 2,
  },
  dotLabelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    width: "100%",
  },
});
