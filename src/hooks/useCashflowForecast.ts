import { useCallback, useEffect, useRef, useState } from "react";
import {
  ForecastAssumptionMode,
  ForecastHorizonMonths,
  ForecastMonthPoint,
  ForecastResult,
  ForecastService,
  ForecastViewMode,
} from "../services/forecast/forecast";
import { ForecastTrajectoryMetric } from "../utils/forecastFormatting";

export function useCashflowForecast() {
  const [view, setView] = useState<ForecastViewMode>("personal");
  const [horizonMonths, setHorizonMonths] =
    useState<ForecastHorizonMonths>(24);
  const [mode, setMode] = useState<ForecastAssumptionMode>("expected");
  const [selectedMetric, setSelectedMetric] =
    useState<ForecastTrajectoryMetric>("spendable");
  const [selectedMonth, setSelectedMonth] =
    useState<ForecastMonthPoint | null>(null);

  const [data, setData] = useState<ForecastResult | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const mountedRef = useRef<boolean>(true);
  const requestSeqRef = useRef<number>(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchForecast = useCallback(
    async (options: { pullToRefresh?: boolean } = {}) => {
      const seq = ++requestSeqRef.current;
      if (options.pullToRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setLoadError(null);

      try {
        const result = await ForecastService.getForecast({
          months: horizonMonths,
          view,
          mode,
        });
        if (!mountedRef.current || seq !== requestSeqRef.current) return;
        setData(result);
      } catch (err) {
        if (!mountedRef.current || seq !== requestSeqRef.current) return;
        console.error("Failed to fetch cash flow forecast:", err);
        setLoadError(
          "We couldn't load your cash flow forecast right now. Pull down or tap Retry to try again.",
        );
      } finally {
        if (mountedRef.current && seq === requestSeqRef.current) {
          setIsLoading(false);
          setIsRefreshing(false);
        }
      }
    },
    [horizonMonths, view, mode],
  );

  const handleRefresh = useCallback(async () => {
    await fetchForecast({ pullToRefresh: true });
  }, [fetchForecast]);

  return {
    view,
    horizonMonths,
    mode,
    selectedMetric,
    selectedMonth,
    data,
    isLoading,
    isRefreshing,
    loadError,
    setView,
    setHorizonMonths,
    setMode,
    setSelectedMetric,
    setSelectedMonth,
    fetchForecast,
    handleRefresh,
  };
}
