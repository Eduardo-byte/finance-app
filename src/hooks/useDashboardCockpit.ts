import { useState, useCallback, useRef, useEffect } from "react";
import { Alert } from "react-native";
import {
  DashboardService,
  DashboardSummaryResponse,
  DashboardViewMode,
} from "../services/dashboard/dashboard";
import { AlertsService, FinancialAlert } from "../services/alerts/alerts";
import {
  HouseholdService,
  HouseholdStatusResponse,
  JointTopUpResponse,
} from "../services/household/household";
import { UserService } from "../services/user/user";
import { AccountsService } from "../services/accounts/accounts";
import { useSettingsStore } from "../store/useSettingsStore";
import { SettlementAccountOption } from "../components/dashboard/SettleUpModal";

export function useDashboardCockpit() {
  const [viewMode, setViewMode] = useState<DashboardViewMode>("personal");
  const [data, setData] = useState<DashboardSummaryResponse | null>(null);
  const [alerts, setAlerts] = useState<FinancialAlert[]>([]);
  const [dismissingAlertIds, setDismissingAlertIds] = useState<
    Record<string, boolean>
  >({});
  const [household, setHousehold] = useState<HouseholdStatusResponse | null>(
    null,
  );
  const [jointTopUp, setJointTopUp] = useState<JointTopUpResponse | null>(null);
  const [accounts, setAccounts] = useState<SettlementAccountOption[]>([]);
  const [profileFirstName, setProfileFirstName] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isSwitchingView, setIsSwitchingView] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const requestSeqRef = useRef(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchDashboardData = useCallback(
    async (targetView: DashboardViewMode) => {
      const requestId = ++requestSeqRef.current;
      try {
        const showAiInsights = useSettingsStore.getState().showAiInsights;
        const [summaryResult, secondaryResults] = await Promise.all([
          DashboardService.getSummary({
            showAiInsights: showAiInsights ? "true" : "false",
            view: targetView,
          }),
          Promise.allSettled([
            AlertsService.getAlerts({ view: targetView }),
            HouseholdService.getHousehold(),
            HouseholdService.getJointTopUp(),
            UserService.getProfile(),
            AccountsService.getAll(),
          ]),
        ]);

        if (!mountedRef.current || requestId !== requestSeqRef.current) {
          return;
        }

        setData(summaryResult);
        setLoadError(null);

        const [alertsRes, householdRes, jointRes, profileRes, accountsRes] =
          secondaryResults;

        if (alertsRes.status === "fulfilled") {
          setAlerts(
            (alertsRes.value.alerts ?? []).filter(
              (item) => !item.is_dismissed,
            ),
          );
        }
        if (householdRes.status === "fulfilled") {
          setHousehold(householdRes.value);
        }
        if (jointRes.status === "fulfilled") {
          setJointTopUp(jointRes.value);
        }
        if (profileRes.status === "fulfilled") {
          setProfileFirstName(profileRes.value.first_name ?? null);
        }
        if (
          accountsRes.status === "fulfilled" &&
          Array.isArray(accountsRes.value)
        ) {
          setAccounts(accountsRes.value as SettlementAccountOption[]);
        }
      } catch (error) {
        if (!mountedRef.current || requestId !== requestSeqRef.current) {
          return;
        }
        const message =
          error instanceof Error && error.message
            ? error.message
            : "We couldn't load your dashboard right now.";
        setLoadError(message);
      } finally {
        if (mountedRef.current && requestId === requestSeqRef.current) {
          setIsLoading(false);
          setIsSwitchingView(false);
        }
      }
    },
    [],
  );

  const fetchCurrentView = useCallback(() => {
    return fetchDashboardData(viewMode);
  }, [fetchDashboardData, viewMode]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchDashboardData(viewMode);
    if (mountedRef.current) {
      setRefreshing(false);
    }
  }, [fetchDashboardData, viewMode]);

  const handleViewSwitch = useCallback(
    (nextView: DashboardViewMode) => {
      if (nextView === viewMode) return;
      setViewMode(nextView);
      setIsSwitchingView(true);
      fetchDashboardData(nextView);
    },
    [fetchDashboardData, viewMode],
  );

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setLoadError(null);
    fetchDashboardData(viewMode);
  }, [fetchDashboardData, viewMode]);

  const handleDismissAlert = useCallback(
    async (alertId: string) => {
      if (dismissingAlertIds[alertId]) return;
      const previousAlerts = alerts;
      setDismissingAlertIds((prev) => ({ ...prev, [alertId]: true }));
      setAlerts((prev) => prev.filter((item) => item.id !== alertId));

      try {
        await AlertsService.dismissAlert(alertId);
      } catch (error) {
        if (mountedRef.current) {
          setAlerts(previousAlerts);
          const message =
            error instanceof Error && error.message
              ? error.message
              : "Please try dismissing this notice again.";
          Alert.alert("Couldn't dismiss notice", message);
        }
      } finally {
        if (mountedRef.current) {
          setDismissingAlertIds((prev) => {
            const next = { ...prev };
            delete next[alertId];
            return next;
          });
        }
      }
    },
    [alerts, dismissingAlertIds],
  );

  return {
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
  };
}
