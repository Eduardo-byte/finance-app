import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { PieChart } from "react-native-gifted-charts";
import { FolderOpen, PieChart as PieIcon, TrendingUp } from "lucide-react-native";
import { AnalyticsBreakdownSlice } from "../../services/analytics/analytics";
import { formatPercentShare } from "../../utils/analyticsFormatting";
import { formatGbp } from "../../utils/formatters";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { EmptyState } from "../ui/EmptyState";

interface AnalyticsCategoryChartCardProps {
  byCategory: AnalyticsBreakdownSlice[];
  byNature: AnalyticsBreakdownSlice[];
  totalExpense: number;
}

type BreakdownTab = "category" | "nature";

export const AnalyticsCategoryChartCard = ({
  byCategory,
  byNature,
  totalExpense,
}: AnalyticsCategoryChartCardProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const [activeTab, setActiveTab] = useState<BreakdownTab>("category");

  const activeRawData = activeTab === "category" ? byCategory : byNature;
  const activePieData = activeRawData.map((slice) => ({
    value: slice.value,
    color: slice.color,
    text: slice.name,
  }));

  return (
    <AppCard variant="elevated" style={styles.card}>
      <View style={styles.chartHeader}>
        <PieIcon size={17} color={colors.primary} />
        <AppText
          variant="cardTitle"
          weight="bold"
          style={{ marginLeft: spacing.xs + 2 }}
        >
          Spending Breakdown
        </AppText>
      </View>

      <View
        style={[
          styles.segmentContainer,
          { backgroundColor: colors.surfaceMuted, borderRadius: radius.md },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.segmentButton,
            activeTab === "category" && {
              backgroundColor: colors.surface,
              borderRadius: radius.sm,
            },
          ]}
          onPress={() => setActiveTab("category")}
          activeOpacity={0.8}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === "category" }}
        >
          <FolderOpen
            size={15}
            color={
              activeTab === "category" ? colors.primary : colors.textSecondary
            }
            style={{ marginRight: 6 }}
          />
          <AppText
            variant="caption"
            weight="bold"
            color={activeTab === "category" ? "primary" : "textSecondary"}
          >
            By Category
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.segmentButton,
            activeTab === "nature" && {
              backgroundColor: colors.surface,
              borderRadius: radius.sm,
            },
          ]}
          onPress={() => setActiveTab("nature")}
          activeOpacity={0.8}
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === "nature" }}
        >
          <TrendingUp
            size={15}
            color={
              activeTab === "nature" ? colors.primary : colors.textSecondary
            }
            style={{ marginRight: 6 }}
          />
          <AppText
            variant="caption"
            weight="bold"
            color={activeTab === "nature" ? "primary" : "textSecondary"}
          >
            By Nature
          </AppText>
        </TouchableOpacity>
      </View>

      {activePieData.length > 0 ? (
        <View style={styles.chartContainer}>
          <View style={styles.chartWrap}>
            <PieChart
              data={activePieData}
              donut
              radius={92}
              innerRadius={56}
              innerCircleColor={colors.surface}
              showText={false}
              focusOnPress
              animationDuration={650}
            />
            <View style={styles.chartCenterText} pointerEvents="none">
              <AppText
                variant="label"
                weight="bold"
                color="textSecondary"
                align="center"
              >
                TOTAL
              </AppText>
              <AppText
                variant="cardTitle"
                weight="bold"
                color="textPrimary"
                align="center"
              >
                {formatGbp(totalExpense)}
              </AppText>
            </View>
          </View>

          <View style={[styles.legendList, { marginTop: spacing.md }]}>
            {activeRawData.map((slice) => {
              const percent =
                totalExpense > 0 ? (slice.value / totalExpense) * 100 : 0;
              const clampedWidth = Math.min(100, Math.max(0, percent));

              return (
                <View
                  key={slice.name}
                  style={[
                    styles.legendRow,
                    { borderBottomColor: colors.border },
                  ]}
                >
                  <View style={styles.legendTopRow}>
                    <View style={styles.legendLeft}>
                      <View
                        style={[
                          styles.legendDot,
                          { backgroundColor: slice.color },
                        ]}
                      />
                      <AppText
                        variant="caption"
                        weight="semibold"
                        numberOfLines={1}
                        style={{ flexShrink: 1, marginLeft: spacing.sm }}
                      >
                        {slice.name}
                      </AppText>
                    </View>
                    <View style={styles.legendRight}>
                      <AppText variant="caption" weight="bold">
                        {formatGbp(slice.value)}
                      </AppText>
                      <AppText
                        variant="label"
                        color="textSecondary"
                        style={{ marginLeft: spacing.xs }}
                      >
                        ({formatPercentShare(percent)})
                      </AppText>
                    </View>
                  </View>

                  <View
                    style={[
                      styles.microProgressBar,
                      {
                        backgroundColor: colors.surfaceMuted,
                        borderRadius: radius.full,
                      },
                    ]}
                  >
                    <View
                      style={{
                        width: `${clampedWidth}%`,
                        height: 6,
                        backgroundColor: slice.color,
                        borderRadius: radius.full,
                      }}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>
      ) : (
        <EmptyState
          title="No expenses tracked"
          description="Add transactions in this period to view category and expense nature breakdowns."
          style={{ marginVertical: 16 }}
        />
      )}
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 0,
  },
  chartHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  segmentContainer: {
    flexDirection: "row",
    padding: 4,
    marginBottom: 16,
  },
  segmentButton: {
    flex: 1,
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 10,
  },
  chartContainer: {
    alignItems: "center",
    width: "100%",
  },
  chartWrap: {
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  chartCenterText: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 8,
  },
  legendList: {
    width: "100%",
  },
  legendRow: {
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  legendTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 5,
  },
  legendLeft: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  legendDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  microProgressBar: {
    height: 6,
    width: "100%",
    overflow: "hidden",
  },
});
