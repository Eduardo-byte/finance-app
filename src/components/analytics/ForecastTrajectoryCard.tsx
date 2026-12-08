import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity, LayoutChangeEvent } from "react-native";
import Svg, {
  Circle,
  Defs,
  Line,
  LinearGradient,
  Path,
  Stop,
} from "react-native-svg";
import { TrendingUp } from "lucide-react-native";
import {
  buildSvgLineGeometry,
  FORECAST_METRIC_OPTIONS,
  ForecastTrajectoryMetric,
  formatCompactGbp,
  formatForecastMonthKey,
} from "../../utils/forecastFormatting";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";

interface ForecastTrajectoryCardProps {
  title: string;
  monthLabels: string[];
  primaryValues: number[];
  primaryLabel: string;
  primaryColor?: string;
  secondaryValues?: number[];
  secondaryLabel?: string;
  referenceValue?: number | null;
  referenceLabel?: string;
  shortageIndices?: number[];
  selectedMetric?: ForecastTrajectoryMetric;
  onSelectMetric?: (metric: ForecastTrajectoryMetric) => void;
}

const CHART_HEIGHT = 176;

export const ForecastTrajectoryCard = ({
  title,
  monthLabels,
  primaryValues,
  primaryLabel,
  primaryColor,
  secondaryValues,
  secondaryLabel,
  referenceValue = null,
  referenceLabel,
  shortageIndices = [],
  selectedMetric,
  onSelectMetric,
}: ForecastTrajectoryCardProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const [chartWidth, setChartWidth] = useState<number>(300);

  const handleLayout = (event: LayoutChangeEvent) => {
    const measured = Math.floor(event.nativeEvent.layout.width);
    if (measured > 80 && measured !== chartWidth) {
      setChartWidth(measured);
    }
  };

  const strokeColor = primaryColor || colors.primary;
  const geometry = buildSvgLineGeometry({
    values: primaryValues,
    secondaryValues,
    width: chartWidth,
    height: CHART_HEIGHT,
    paddingHorizontal: 10,
    paddingVertical: 14,
    referenceValue,
  });

  const shortageSet = new Set(shortageIndices);
  const firstMonthLabel = formatForecastMonthKey(monthLabels[0]);
  const midIndex = Math.floor(monthLabels.length / 2);
  const midMonthLabel =
    monthLabels.length > 2 ? formatForecastMonthKey(monthLabels[midIndex]) : "";
  const lastMonthLabel =
    monthLabels.length > 1
      ? formatForecastMonthKey(monthLabels[monthLabels.length - 1])
      : "";

  return (
    <AppCard variant="elevated" style={styles.card}>
      <View style={styles.headerRow}>
        <TrendingUp size={17} color={strokeColor} />
        <AppText
          variant="cardTitle"
          weight="bold"
          style={{ marginLeft: spacing.xs + 2, flex: 1 }}
        >
          {title}
        </AppText>
      </View>

      {selectedMetric && onSelectMetric ? (
        <View
          style={[
            styles.metricTabs,
            { backgroundColor: colors.surfaceMuted, borderRadius: radius.md },
          ]}
        >
          {FORECAST_METRIC_OPTIONS.map((option) => {
            const isSelected = selectedMetric === option.id;
            return (
              <TouchableOpacity
                key={option.id}
                onPress={() => onSelectMetric(option.id)}
                style={[
                  styles.metricTabButton,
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
                  color={isSelected ? "primary" : "textSecondary"}
                >
                  {option.label}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : null}

      <View style={styles.axisMetaRow}>
        <AppText variant="label" color="textSecondary">
          High: {formatCompactGbp(geometry.primary.dataMax)}
        </AppText>
        <AppText variant="label" color="textSecondary">
          Low: {formatCompactGbp(geometry.primary.dataMin)}
        </AppText>
      </View>

      <View style={styles.svgContainer} onLayout={handleLayout}>
        {geometry.primary.points.length > 0 ? (
          <Svg width={chartWidth} height={CHART_HEIGHT}>
            <Defs>
              <LinearGradient id="trajectoryFill" x1="0" y1="0" x2="0" y2="1">
                <Stop offset="0%" stopColor={strokeColor} stopOpacity={0.22} />
                <Stop offset="100%" stopColor={strokeColor} stopOpacity={0.01} />
              </LinearGradient>
            </Defs>

            {/* Subtle horizontal guide lines */}
            <Line
              x1={10}
              y1={14}
              x2={chartWidth - 10}
              y2={14}
              stroke={colors.border}
              strokeWidth={1}
              strokeOpacity={0.5}
            />
            <Line
              x1={10}
              y1={CHART_HEIGHT / 2}
              x2={chartWidth - 10}
              y2={CHART_HEIGHT / 2}
              stroke={colors.border}
              strokeWidth={1}
              strokeOpacity={0.4}
            />
            <Line
              x1={10}
              y1={CHART_HEIGHT - 14}
              x2={chartWidth - 10}
              y2={CHART_HEIGHT - 14}
              stroke={colors.border}
              strokeWidth={1}
              strokeOpacity={0.5}
            />

            {/* Zero axis when trajectory crosses below £0 */}
            {geometry.primary.zeroY !== null ? (
              <Line
                x1={10}
                y1={geometry.primary.zeroY}
                x2={chartWidth - 10}
                y2={geometry.primary.zeroY}
                stroke={colors.danger}
                strokeWidth={1.2}
                strokeDasharray="4,4"
              />
            ) : null}

            {/* Safe Buffer reference line */}
            {geometry.primary.referenceY !== null ? (
              <Line
                x1={10}
                y1={geometry.primary.referenceY}
                x2={chartWidth - 10}
                y2={geometry.primary.referenceY}
                stroke={colors.warning}
                strokeWidth={1.2}
                strokeDasharray="5,4"
              />
            ) : null}

            {/* Area fill under primary line (single-series mode) */}
            {!geometry.secondary && geometry.primary.areaPath ? (
              <Path d={geometry.primary.areaPath} fill="url(#trajectoryFill)" />
            ) : null}

            {/* Secondary baseline dashed overlay (What-If comparison) */}
            {geometry.secondary && geometry.secondary.linePath ? (
              <Path
                d={geometry.secondary.linePath}
                fill="none"
                stroke={colors.textSecondary}
                strokeWidth={2}
                strokeDasharray="5,4"
              />
            ) : null}

            {/* Primary trajectory curve */}
            {geometry.primary.linePath ? (
              <Path
                d={geometry.primary.linePath}
                fill="none"
                stroke={strokeColor}
                strokeWidth={2.5}
              />
            ) : null}

            {/* Highlight end point and any cash-shortage dots */}
            {geometry.primary.points.map((pt, idx) => {
              const isShortage = shortageSet.has(idx);
              const isEndpoint =
                idx === 0 || idx === geometry.primary.points.length - 1;
              if (!isShortage && !isEndpoint) return null;
              return (
                <Circle
                  key={`pt-${idx}`}
                  cx={pt.x}
                  cy={pt.y}
                  r={isShortage ? 4.5 : 3.5}
                  fill={isShortage ? colors.danger : strokeColor}
                  stroke={colors.surface}
                  strokeWidth={1.5}
                />
              );
            })}
          </Svg>
        ) : null}
      </View>

      <View style={styles.xAxisRow}>
        <AppText variant="label" color="textSecondary">
          {firstMonthLabel}
        </AppText>
        {midMonthLabel ? (
          <AppText variant="label" color="textSecondary">
            {midMonthLabel}
          </AppText>
        ) : null}
        {lastMonthLabel ? (
          <AppText variant="label" color="textSecondary">
            {lastMonthLabel}
          </AppText>
        ) : null}
      </View>

      <View style={[styles.legendRow, { borderTopColor: colors.border }]}>
        <View style={styles.legendItem}>
          <View style={[styles.legendLine, { backgroundColor: strokeColor }]} />
          <AppText variant="label" color="textSecondary">
            {primaryLabel}
          </AppText>
        </View>

        {secondaryLabel ? (
          <View style={styles.legendItem}>
            <View
              style={[
                styles.legendDashed,
                { borderColor: colors.textSecondary },
              ]}
            />
            <AppText variant="label" color="textSecondary">
              {secondaryLabel}
            </AppText>
          </View>
        ) : null}

        {referenceLabel && geometry.primary.referenceY !== null ? (
          <View style={styles.legendItem}>
            <View
              style={[styles.legendDashed, { borderColor: colors.warning }]}
            />
            <AppText variant="label" color="textSecondary">
              {referenceLabel}
            </AppText>
          </View>
        ) : null}
      </View>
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
    marginBottom: 10,
  },
  metricTabs: {
    flexDirection: "row",
    padding: 4,
    marginBottom: 10,
  },
  metricTabButton: {
    flex: 1,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  axisMetaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  svgContainer: {
    width: "100%",
    height: CHART_HEIGHT,
  },
  xAxisRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  legendRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  legendLine: {
    width: 14,
    height: 3,
    borderRadius: 2,
  },
  legendDashed: {
    width: 14,
    height: 0,
    borderTopWidth: 2,
    borderStyle: "dashed",
  },
});
