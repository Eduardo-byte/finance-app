import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { AlertTriangle, RefreshCw } from "lucide-react-native";
import { useAuthStore } from "../../store/useAuthStore";
import { useAppTheme } from "../../theme";
import { useRefreshOnAiMutation } from "../../hooks/useRefreshOnAiMutation";
import { useThemeStore } from "../../store/useThemeStore";
import { useDashboardCockpit } from "../../hooks/useDashboardCockpit";

// UI Primitives
import { AppScreen } from "../../components/ui/AppScreen";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { AppButton } from "../../components/ui/AppButton";
import { StatCard } from "../../components/ui/StatCard";
import { AppAiChatModal } from "../../ai/components/AppAiChatModal";

// Modular Dashboard Components
import { DashboardHeader } from "../../components/dashboard/DashboardHeader";
import { SafeToSpendHeroCard } from "../../components/dashboard/SafeToSpendHeroCard";
import { CalmAlertsBanner } from "../../components/dashboard/CalmAlertsBanner";
import { ResilienceSummaryRow } from "../../components/dashboard/ResilienceSummaryRow";
import { CoupleLedgerCard } from "../../components/dashboard/CoupleLedgerCard";
import { SettleUpModal } from "../../components/dashboard/SettleUpModal";
import { JointTopUpCard } from "../../components/dashboard/JointTopUpCard";
import { DashboardActivitySection } from "../../components/dashboard/DashboardActivitySection";

function resolveGreetingName(
  firstName: string | null,
  email?: string | null,
): string {
  const cleanedFirst = firstName?.trim();
  if (cleanedFirst) return cleanedFirst;

  const emailLocal = email?.split("@")[0]?.split(".")[0]?.trim();
  if (emailLocal) {
    return emailLocal.charAt(0).toUpperCase() + emailLocal.slice(1);
  }
  return "there";
}

export const DashboardScreen = ({ navigation }: { navigation: any }) => {
  const { colors, spacing } = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const { toggleTheme: globalToggleTheme } = useThemeStore();

  const {
    viewMode,
    data,
    alerts,
    dismissingAlertIds,
    household,
    jointTopUp,
    accounts,
    profileFirstName,
    isLoading,
    isSwitchingView,
    refreshing,
    loadError,
    fetchDashboardData,
    fetchCurrentView,
    handleRefresh,
    handleViewSwitch,
    handleRetry,
    handleDismissAlert,
  } = useDashboardCockpit();

  const [selectedInsight, setSelectedInsight] = useState<string | null>(null);
  const [isChatVisible, setIsChatVisible] = useState(false);
  const [isSettleModalVisible, setIsSettleModalVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchCurrentView();
    }, [fetchCurrentView]),
  );

  useRefreshOnAiMutation(fetchCurrentView);

  if (isLoading && !data) {
    return (
      <View
        style={[
          styles.centeredState,
          { backgroundColor: colors.background, padding: spacing.lg },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <AppText
          variant="body"
          color="textSecondary"
          style={{ marginTop: spacing.sm }}
        >
          Loading your financial cockpit...
        </AppText>
      </View>
    );
  }

  if (!data) {
    return (
      <View
        style={[
          styles.centeredState,
          { backgroundColor: colors.background, padding: spacing.lg },
        ]}
      >
        <AppCard variant="elevated" accentBorder="danger">
          <View style={styles.errorHeader}>
            <AlertTriangle size={20} color={colors.danger} />
            <AppText
              variant="cardTitle"
              weight="bold"
              style={{ marginLeft: 8 }}
            >
              Couldn&apos;t load your dashboard
            </AppText>
          </View>
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: spacing.xs, lineHeight: 18 }}
          >
            {loadError || "Please check your connection and try again."}
          </AppText>
          <AppButton
            title="Try Again"
            onPress={handleRetry}
            style={{ marginTop: spacing.md }}
          />
        </AppCard>
      </View>
    );
  }

  const greetingName = resolveGreetingName(profileFirstName, user?.email);
  const partnerName =
    data.partnerDebt?.partnerName || household?.partner?.displayName || null;
  const partnerId = household?.partner?.id ?? null;

  return (
    <AppScreen
      scrollable
      refreshing={refreshing}
      onRefresh={handleRefresh}
      withSafeArea
      containerStyle={{ backgroundColor: colors.background }}
    >
      <DashboardHeader
        greetingName={greetingName}
        viewMode={viewMode}
        isSwitchingView={isSwitchingView}
        onSwitchView={handleViewSwitch}
        onToggleTheme={globalToggleTheme}
        onPressSettings={() => navigation.navigate("Settings")}
      />

      <View style={{ paddingHorizontal: spacing.md }}>
        {loadError && (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => fetchDashboardData(viewMode)}
          >
            <AppCard
              variant="muted"
              accentBorder="warning"
              style={{ marginVertical: spacing.xs }}
            >
              <View style={styles.inlineErrorRow}>
                <RefreshCw size={15} color={colors.warning} />
                <AppText
                  variant="caption"
                  color="textSecondary"
                  style={{ flex: 1, marginLeft: 8 }}
                >
                  {loadError} Tap to retry.
                </AppText>
              </View>
            </AppCard>
          </TouchableOpacity>
        )}

        <SafeToSpendHeroCard
          viewMode={viewMode}
          safeToSpendToday={data.safeToSpendToday ?? data.safeToSpend ?? 0}
          availableCashToday={
            data.availableCashToday ?? data.safeToSpendBalance ?? 0
          }
          committedBeforePayday={data.committedBeforePayday ?? 0}
          projectedBeforePayday={data.projectedBeforePayday ?? 0}
          projectedAfterPayday={data.projectedAfterPayday ?? 0}
          excludedNonSpendableBalance={data.excludedNonSpendableBalance ?? 0}
          daysUntilPayday={data.daysUntilPayday}
          paydayProgress={data.paydayProgress}
          nextPaydayDate={data.nextPaydayDate}
          liquidityMetrics={data.liquidityMetrics}
          breakdown={data.safeToSpendBreakdown ?? []}
        />

        <CalmAlertsBanner
          alerts={alerts}
          dismissingIds={dismissingAlertIds}
          onDismiss={handleDismissAlert}
        />

        <CoupleLedgerCard
          partnerDebt={data.partnerDebt}
          canSettle={Boolean(partnerName && partnerId)}
          onPressSettleUp={() => setIsSettleModalVisible(true)}
        />

        <JointTopUpCard jointTopUp={jointTopUp} />

        <View style={[styles.statsRow, { marginTop: spacing.sm }]}>
          <StatCard label="Total Balance" value={data.totalBalance ?? 0} />
        </View>
        <View style={[styles.statsRow, { marginTop: spacing.xs }]}>
          <StatCard
            label="Cycle Income"
            value={data.monthlyIncome ?? 0}
            type="income"
          />
          <StatCard
            label="Cycle Expenses"
            value={data.monthlyExpenses ?? 0}
            type="expense"
          />
        </View>

        <ResilienceSummaryRow
          debtSummary={data.debtSummary}
          emergencyFundMonths={data.emergencyFundMonths ?? null}
          savingsResilienceSummary={data.savingsResilienceSummary}
          upcomingBillsCount={data.upcomingBills?.length ?? 0}
          onPressMoneyHub={() => navigation.navigate("MoneyHub")}
        />

        <DashboardActivitySection
          upcomingBills={data.upcomingBills ?? []}
          insights={data.insights ?? []}
          recentTransactions={data.recentTransactions ?? []}
          onSelectInsight={(insight) => {
            setSelectedInsight(insight);
            setIsChatVisible(true);
          }}
          onPressTransactions={() => navigation.navigate("Transactions")}
        />
      </View>

      {partnerName ? (
        <SettleUpModal
          visible={isSettleModalVisible}
          onClose={() => setIsSettleModalVisible(false)}
          onSettled={() => fetchDashboardData(viewMode)}
          currentUserId={user?.id ?? ""}
          partnerId={partnerId}
          partnerName={partnerName}
          netOwedToMe={data.partnerDebt?.netOwedToMe ?? 0}
          accounts={accounts}
        />
      ) : null}

      <AppAiChatModal
        visible={isChatVisible}
        onClose={() => {
          setIsChatVisible(false);
          setSelectedInsight(null);
        }}
        initialPrompt={selectedInsight || undefined}
      />
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  centeredState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  inlineErrorRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  statsRow: {
    flexDirection: "row",
    width: "100%",
  },
});
