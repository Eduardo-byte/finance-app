import React, { useCallback, useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  BarChart3,
  LineChart,
  SlidersHorizontal,
} from "lucide-react-native";
import { useRefreshOnAiMutation } from "../../hooks/useRefreshOnAiMutation";
import { useSpendingAnalytics } from "../../hooks/useSpendingAnalytics";
import { useAppTheme } from "../../theme";
import { AppScreen } from "../../components/ui/AppScreen";
import { AppText } from "../../components/ui/AppText";
import { AiHeaderButton } from "../../ai/components/AiHeaderButton";
import { SpendingAnalyticsView } from "../../components/analytics/SpendingAnalyticsView";
import { AnalyticsModePreviewCard } from "../../components/analytics/AnalyticsModePreviewCard";

type AnalyticsMode = "spending" | "forecast" | "what_if";

const ANALYTICS_MODES: { id: AnalyticsMode; label: string }[] = [
  { id: "spending", label: "Spending & Cash Flow" },
  { id: "forecast", label: "24-Month Forecast" },
  { id: "what_if", label: "What-If Simulator" },
];

export const AnalyticsScreen = () => {
  const { colors, spacing, radius } = useAppTheme();
  const [activeMode, setActiveMode] = useState<AnalyticsMode>("spending");

  const {
    selectedMonthDate,
    activeFilter,
    cycleMode,
    paydayDay,
    data,
    isLoading,
    isRefreshing,
    loadError,
    setActiveFilter,
    setCycleMode,
    stepMonth,
    resetToCurrentMonth,
    fetchAnalytics,
    handleRefresh,
  } = useSpendingAnalytics();

  useFocusEffect(
    useCallback(() => {
      if (activeMode === "spending") {
        fetchAnalytics();
      }
    }, [activeMode, fetchAnalytics]),
  );

  useRefreshOnAiMutation(fetchAnalytics);

  const renderModeIcon = (modeId: AnalyticsMode, isSelected: boolean) => {
    const iconColor = isSelected ? colors.primary : colors.textSecondary;
    if (modeId === "forecast") {
      return <LineChart size={15} color={iconColor} />;
    }
    if (modeId === "what_if") {
      return <SlidersHorizontal size={15} color={iconColor} />;
    }
    return <BarChart3 size={15} color={iconColor} />;
  };

  return (
    <AppScreen
      withSafeArea={false}
      containerStyle={{ paddingTop: 0 }}
      scrollable={true}
      onRefresh={activeMode === "spending" ? handleRefresh : undefined}
      refreshing={isRefreshing}
    >
      <View
        style={[
          styles.headerRow,
          {
            paddingHorizontal: spacing.md,
            paddingTop: spacing.sm + 4,
            paddingBottom: spacing.sm,
          },
        ]}
      >
        <View style={{ flex: 1, paddingRight: spacing.sm }}>
          <AppText variant="sectionTitle" weight="bold">
            Analytics & Insights
          </AppText>
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: 2 }}
          >
            Track your spending mix, cash flow trends, and clear patterns.
          </AppText>
        </View>
        <AiHeaderButton />
      </View>

      {/* 3-Mode Top Switcher */}
      <View
        style={[
          styles.modeSwitcher,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor: colors.border,
            borderRadius: radius.md,
            marginHorizontal: spacing.md,
            marginBottom: spacing.sm + 4,
          },
        ]}
      >
        {ANALYTICS_MODES.map((mode) => {
          const isSelected = activeMode === mode.id;
          return (
            <TouchableOpacity
              key={mode.id}
              onPress={() => setActiveMode(mode.id)}
              style={[
                styles.modeButton,
                isSelected && {
                  backgroundColor: colors.surface,
                  borderRadius: radius.sm,
                },
              ]}
              activeOpacity={0.8}
              accessibilityRole="tab"
              accessibilityState={{ selected: isSelected }}
            >
              {renderModeIcon(mode.id, isSelected)}
              <AppText
                variant="label"
                weight="bold"
                color={isSelected ? "primary" : "textSecondary"}
                align="center"
                numberOfLines={2}
                style={{ marginTop: 4 }}
              >
                {mode.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {activeMode === "spending" ? (
        <SpendingAnalyticsView
          selectedMonthDate={selectedMonthDate}
          activeFilter={activeFilter}
          cycleMode={cycleMode}
          paydayDay={paydayDay}
          data={data}
          isLoading={isLoading}
          loadError={loadError}
          onSelectFilter={setActiveFilter}
          onSelectCycleMode={setCycleMode}
          onStepMonth={stepMonth}
          onResetToCurrentMonth={resetToCurrentMonth}
          onRetry={fetchAnalytics}
        />
      ) : (
        <AnalyticsModePreviewCard
          mode={activeMode}
          onBackToSpending={() => setActiveMode("spending")}
        />
      )}
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modeSwitcher: {
    flexDirection: "row",
    padding: 4,
    borderWidth: 1,
    gap: 4,
  },
  modeButton: {
    flex: 1,
    minHeight: 54,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
});
