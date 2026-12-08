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
import { useCashflowForecast } from "../../hooks/useCashflowForecast";
import { useWhatIfSimulator } from "../../hooks/useWhatIfSimulator";
import { useAppTheme } from "../../theme";
import { AppScreen } from "../../components/ui/AppScreen";
import { AppText } from "../../components/ui/AppText";
import { AiHeaderButton } from "../../ai/components/AiHeaderButton";
import { SpendingAnalyticsView } from "../../components/analytics/SpendingAnalyticsView";
import { ForecastView } from "../../components/analytics/ForecastView";
import { WhatIfSimulatorView } from "../../components/analytics/WhatIfSimulatorView";

type AnalyticsMode = "spending" | "forecast" | "what_if";

const ANALYTICS_MODES: { id: AnalyticsMode; label: string }[] = [
  { id: "spending", label: "Spending & Cash Flow" },
  { id: "forecast", label: "24-Month Forecast" },
  { id: "what_if", label: "What-If Simulator" },
];

export const AnalyticsScreen = () => {
  const { colors, spacing, radius } = useAppTheme();
  const [activeMode, setActiveMode] = useState<AnalyticsMode>("spending");

  const spending = useSpendingAnalytics();
  const forecast = useCashflowForecast();
  const whatIf = useWhatIfSimulator();

  const { fetchAnalytics, handleRefresh: handleSpendingRefresh } = spending;
  const { fetchForecast, handleRefresh: handleForecastRefresh } = forecast;
  const { loadScenarios, handleRefresh: handleWhatIfRefresh } = whatIf;

  const refreshActiveMode = useCallback(async () => {
    if (activeMode === "spending") {
      await fetchAnalytics();
    } else if (activeMode === "forecast") {
      await fetchForecast();
    } else {
      await loadScenarios();
    }
  }, [activeMode, fetchAnalytics, fetchForecast, loadScenarios]);

  const handlePullRefresh = useCallback(async () => {
    if (activeMode === "spending") {
      await handleSpendingRefresh();
    } else if (activeMode === "forecast") {
      await handleForecastRefresh();
    } else {
      await handleWhatIfRefresh();
    }
  }, [
    activeMode,
    handleSpendingRefresh,
    handleForecastRefresh,
    handleWhatIfRefresh,
  ]);

  useFocusEffect(
    useCallback(() => {
      void refreshActiveMode();
    }, [refreshActiveMode]),
  );

  useRefreshOnAiMutation(refreshActiveMode);

  const isRefreshing =
    activeMode === "spending"
      ? spending.isRefreshing
      : activeMode === "forecast"
        ? forecast.isRefreshing
        : whatIf.isRefreshing;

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
      onRefresh={handlePullRefresh}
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
            Track your spending mix, 24-month forecast, and What-If decisions.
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
          selectedMonthDate={spending.selectedMonthDate}
          activeFilter={spending.activeFilter}
          cycleMode={spending.cycleMode}
          paydayDay={spending.paydayDay}
          data={spending.data}
          isLoading={spending.isLoading}
          loadError={spending.loadError}
          onSelectFilter={spending.setActiveFilter}
          onSelectCycleMode={spending.setCycleMode}
          onStepMonth={spending.stepMonth}
          onResetToCurrentMonth={spending.resetToCurrentMonth}
          onRetry={spending.fetchAnalytics}
        />
      ) : activeMode === "forecast" ? (
        <ForecastView
          view={forecast.view}
          horizonMonths={forecast.horizonMonths}
          mode={forecast.mode}
          selectedMetric={forecast.selectedMetric}
          selectedMonth={forecast.selectedMonth}
          data={forecast.data}
          isLoading={forecast.isLoading}
          loadError={forecast.loadError}
          onSelectView={forecast.setView}
          onSelectHorizon={forecast.setHorizonMonths}
          onSelectMode={forecast.setMode}
          onSelectMetric={forecast.setSelectedMetric}
          onInspectMonth={forecast.setSelectedMonth}
          onRetry={forecast.fetchForecast}
        />
      ) : (
        <WhatIfSimulatorView
          view={whatIf.view}
          mode={whatIf.mode}
          horizonMonths={whatIf.horizonMonths}
          scenarios={whatIf.scenarios}
          selectedScenario={whatIf.selectedScenario}
          selectedScenarioId={whatIf.selectedScenarioId}
          simulation={whatIf.simulation}
          isLoadingList={whatIf.isLoadingList}
          isSimulating={whatIf.isSimulating}
          isSaving={whatIf.isSaving}
          isConverting={whatIf.isConverting}
          errorMessage={whatIf.errorMessage}
          statusMessage={whatIf.statusMessage}
          onSelectView={whatIf.setView}
          onSelectMode={whatIf.setMode}
          onSelectHorizon={whatIf.setHorizonMonths}
          onSimulateSaved={whatIf.simulateSavedScenario}
          onSimulateDraft={whatIf.simulateDraftPreview}
          onSaveAndSimulate={whatIf.saveAndSimulateScenario}
          onDeleteScenario={whatIf.deleteScenario}
          onConvertScenario={whatIf.convertScenarioToPlannedEvents}
          onRetry={whatIf.loadScenarios}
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
