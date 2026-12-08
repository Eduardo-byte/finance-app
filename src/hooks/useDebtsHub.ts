import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "@react-navigation/native";
import { useRefreshOnAiMutation } from "./useRefreshOnAiMutation";
import {
  DebtPortfolioSummary,
  DebtRecord,
  DebtStatusFilter,
  DebtsService,
} from "../services/debts/debts";
import { AccountRecord, AccountsService } from "../services/accounts/accounts";
import { DashboardViewMode } from "../services/dashboard/dashboard";

export function useDebtsHub() {
  const [viewMode, setViewMode] = useState<DashboardViewMode>("personal");
  const [statusFilter, setStatusFilter] = useState<DebtStatusFilter>("active");
  const [summary, setSummary] = useState<DebtPortfolioSummary | null>(null);
  const [debts, setDebts] = useState<DebtRecord[]>([]);
  const [accounts, setAccounts] = useState<AccountRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadDebtsData = useCallback(
    async (targetView: DashboardViewMode, targetStatus: DebtStatusFilter) => {
      const requestId = ++requestSeqRef.current;
      try {
        const [summaryRes, listRes, accountsRes] = await Promise.all([
          DebtsService.getSummary(targetView),
          DebtsService.getAll({ view: targetView, status: targetStatus }),
          AccountsService.getAll().catch(() => [] as AccountRecord[]),
        ]);

        if (!mountedRef.current || requestId !== requestSeqRef.current) return;

        setSummary(summaryRes ?? null);
        setDebts(Array.isArray(listRes) ? listRes : []);
        setAccounts(Array.isArray(accountsRes) ? accountsRes : []);
        setLoadError(null);
      } catch (error) {
        if (!mountedRef.current || requestId !== requestSeqRef.current) return;
        const message =
          error instanceof Error && error.message
            ? error.message
            : "We couldn't load your debts right now.";
        setLoadError(message);
      } finally {
        if (mountedRef.current && requestId === requestSeqRef.current) {
          setIsLoading(false);
        }
      }
    },
    [],
  );

  const reloadCurrentView = useCallback(() => {
    return loadDebtsData(viewMode, statusFilter);
  }, [loadDebtsData, viewMode, statusFilter]);

  useFocusEffect(
    useCallback(() => {
      void reloadCurrentView();
    }, [reloadCurrentView]),
  );

  useRefreshOnAiMutation(reloadCurrentView);

  const handleSwitchView = useCallback(
    (nextView: DashboardViewMode) => {
      if (nextView === viewMode) return;
      setViewMode(nextView);
      void loadDebtsData(nextView, statusFilter);
    },
    [loadDebtsData, statusFilter, viewMode],
  );

  const handleSwitchStatus = useCallback(
    (nextStatus: DebtStatusFilter) => {
      if (nextStatus === statusFilter) return;
      setStatusFilter(nextStatus);
      void loadDebtsData(viewMode, nextStatus);
    },
    [loadDebtsData, statusFilter, viewMode],
  );

  return {
    viewMode,
    statusFilter,
    summary,
    debts,
    accounts,
    isLoading,
    loadError,
    reloadCurrentView,
    handleSwitchView,
    handleSwitchStatus,
  };
}
