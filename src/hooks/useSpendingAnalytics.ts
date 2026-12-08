import { useCallback, useEffect, useRef, useState } from "react";
import {
  AnalyticsCycleMode,
  AnalyticsFilterMode,
  AnalyticsService,
  AnalyticsV2Response,
} from "../services/analytics/analytics";
import { UserService } from "../services/user/user";
import {
  createClampedMonthDate,
  stepAnalyticsMonth,
} from "../utils/analyticsFormatting";

export function useSpendingAnalytics() {
  const [selectedMonthDate, setSelectedMonthDate] = useState<Date>(() => {
    const now = new Date();
    return createClampedMonthDate(now.getFullYear(), now.getMonth());
  });
  const [activeFilter, setActiveFilter] =
    useState<AnalyticsFilterMode>("combined");
  const [cycleMode, setCycleModeState] =
    useState<AnalyticsCycleMode>("calendar");
  const [paydayDay, setPaydayDay] = useState<number | null>(null);

  const [data, setData] = useState<AnalyticsV2Response | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const mountedRef = useRef<boolean>(true);
  const requestSeqRef = useRef<number>(0);
  const hasHydratedProfileRef = useRef<boolean>(false);
  const userOverrodeCycleRef = useRef<boolean>(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (hasHydratedProfileRef.current) return;
    hasHydratedProfileRef.current = true;

    let active = true;
    UserService.getProfile()
      .then((profile) => {
        if (!active || !mountedRef.current || !profile) return;
        if (typeof profile.payday_day === "number" && profile.payday_day >= 1) {
          setPaydayDay(profile.payday_day);
        }
        if (
          !userOverrodeCycleRef.current &&
          (profile.reporting_cycle_mode === "payday" ||
            profile.reporting_cycle_mode === "calendar")
        ) {
          setCycleModeState(profile.reporting_cycle_mode);
        }
      })
      .catch(() => {
        // Keep safe default calendar cycle when profile fetch fails
      });

    return () => {
      active = false;
    };
  }, []);

  const setCycleMode = useCallback((nextMode: AnalyticsCycleMode) => {
    userOverrodeCycleRef.current = true;
    setCycleModeState(nextMode);
  }, []);

  const stepMonth = useCallback((offset: number) => {
    setSelectedMonthDate((previous) => stepAnalyticsMonth(previous, offset));
  }, []);

  const resetToCurrentMonth = useCallback(() => {
    const now = new Date();
    setSelectedMonthDate(
      createClampedMonthDate(now.getFullYear(), now.getMonth()),
    );
  }, []);

  const fetchAnalytics = useCallback(
    async (options: { pullToRefresh?: boolean } = {}) => {
      const requestId = ++requestSeqRef.current;
      if (options.pullToRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setLoadError(null);

      try {
        const month = String(selectedMonthDate.getMonth() + 1);
        const year = String(selectedMonthDate.getFullYear());
        const response = await AnalyticsService.getAnalytics({
          month,
          year,
          filter: activeFilter,
          cycle_mode: cycleMode,
        });

        if (!mountedRef.current || requestId !== requestSeqRef.current) {
          return;
        }
        setData(response);
      } catch (err) {
        if (!mountedRef.current || requestId !== requestSeqRef.current) {
          return;
        }
        console.error("Failed to load analytics:", err);
        setLoadError(
          "We couldn't load your spending analytics right now. Pull down or tap Retry to try again.",
        );
      } finally {
        if (mountedRef.current && requestId === requestSeqRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [selectedMonthDate, activeFilter, cycleMode],
  );

  const handleRefresh = useCallback(async () => {
    await fetchAnalytics({ pullToRefresh: true });
  }, [fetchAnalytics]);

  return {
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
  };
}
