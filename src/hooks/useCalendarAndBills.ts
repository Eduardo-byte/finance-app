import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useRefreshOnAiMutation } from "./useRefreshOnAiMutation";
import { AccountRecord, AccountsService } from "../services/accounts/accounts";
import {
  CalendarEventRecord,
  CalendarProjectionResult,
  CalendarService,
  CalendarViewMode,
} from "../services/calendar/calendar";
import {
  CategoriesService,
  CategoryRecord,
} from "../services/categories/categories";
import {
  IncomeSourceRecord,
  IncomeSourcesService,
} from "../services/income/incomeSources";
import {
  RecurringRecord,
  RecurringService,
} from "../services/transactions/recurring";
import { useFinanceRefreshStore } from "../store/useFinanceRefreshStore";
import {
  addDaysToIso,
  getMonthRange,
  getTodayLocalIso,
  getUkWeekRange,
  normalizeRecurringMonthlyAmount,
  stepCalendarMonth,
} from "../utils/calendarMetrics";
import { formatShortDateUtc } from "../utils/formatters";
import type { CalendarDisplayMode } from "../components/money-hub/CalendarProjectionView";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function useCalendarAndBills() {
  const todayIso = useMemo(() => getTodayLocalIso(), []);
  const [initYear, initMonth] = useMemo(() => {
    const parts = todayIso.split("-").map(Number);
    return [parts[0], parts[1]];
  }, [todayIso]);

  const [viewMode, setViewMode] = useState<CalendarViewMode>("personal");
  const [displayMode, setDisplayMode] = useState<CalendarDisplayMode>("month");
  const [calendarYear, setCalendarYear] = useState(initYear);
  const [calendarMonth, setCalendarMonth] = useState(initMonth);
  const [weekAnchorIso, setWeekAnchorIso] = useState(todayIso);
  const [selectedDate, setSelectedDate] = useState(todayIso);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [projection, setProjection] = useState<CalendarProjectionResult | null>(
    null,
  );
  const [events, setEvents] = useState<CalendarEventRecord[]>([]);
  const [bills, setBills] = useState<RecurringRecord[]>([]);
  const [incomeSources, setIncomeSources] = useState<IncomeSourceRecord[]>([]);
  const [accounts, setAccounts] = useState<AccountRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);

  const mountedRef = useRef(true);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const activeRange = useMemo(() => {
    if (displayMode === "week") {
      return getUkWeekRange(weekAnchorIso);
    }
    const monthRange = getMonthRange(calendarYear, calendarMonth);
    return { from: monthRange.from, to: monthRange.to };
  }, [displayMode, weekAnchorIso, calendarYear, calendarMonth]);

  const periodLabel = useMemo(() => {
    if (displayMode === "week") {
      return `${formatShortDateUtc(activeRange.from)} – ${formatShortDateUtc(activeRange.to)}`;
    }
    return `${MONTH_NAMES[calendarMonth - 1] || ""} ${calendarYear}`;
  }, [displayMode, activeRange, calendarMonth, calendarYear]);

  const loadData = useCallback(async () => {
    const reqId = ++requestSeqRef.current;
    try {
      const [
        projData,
        eventsData,
        billsData,
        incomeData,
        accountsData,
        catsData,
      ] = await Promise.all([
        CalendarService.getProjection({
          from: activeRange.from,
          to: activeRange.to,
          view: viewMode,
        }),
        CalendarService.getEvents({
          from: activeRange.from,
          to: activeRange.to,
          view: viewMode,
          include_materialized: true,
        }),
        RecurringService.getAll(),
        IncomeSourcesService.getAll(viewMode === "household"),
        AccountsService.getAll(),
        CategoriesService.getAll(),
      ]);

      if (!mountedRef.current || reqId !== requestSeqRef.current) return;

      setProjection(projData ?? null);
      setEvents(Array.isArray(eventsData) ? eventsData : []);
      setBills(Array.isArray(billsData) ? billsData : []);
      setIncomeSources(Array.isArray(incomeData) ? incomeData : []);
      setAccounts(Array.isArray(accountsData) ? accountsData : []);
      setCategories(
        (Array.isArray(catsData) ? catsData : []).filter(
          (cat) => cat.type === "expense",
        ),
      );
      setLoadError(null);
    } catch (error) {
      if (!mountedRef.current || reqId !== requestSeqRef.current) return;
      setLoadError(
        error instanceof Error && error.message
          ? error.message
          : "We couldn't load your financial calendar right now.",
      );
    } finally {
      if (mountedRef.current && reqId === requestSeqRef.current) {
        setIsLoading(false);
      }
    }
  }, [activeRange.from, activeRange.to, viewMode]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  useRefreshOnAiMutation(loadData);

  const handleStepPeriod = (delta: number) => {
    if (displayMode === "week") {
      const nextAnchor = addDaysToIso(weekAnchorIso, delta * 7);
      setWeekAnchorIso(nextAnchor);
      setSelectedDate(nextAnchor);
      return;
    }
    const next = stepCalendarMonth(calendarYear, calendarMonth, delta);
    setCalendarYear(next.year);
    setCalendarMonth(next.month);
    const nextRange = getMonthRange(next.year, next.month);
    setSelectedDate(nextRange.from);
  };

  const handleReconcileEvent = async (event: CalendarEventRecord) => {
    setBusyEventId(event.id);
    try {
      if (event.isVirtual && event.recurring_id) {
        await RecurringService.pay(event.recurring_id, {
          amount: event.amount,
          account_id: event.account_id || accounts[0]?.id,
          date: getTodayLocalIso(),
          note: event.title,
        });
      } else {
        await CalendarService.reconcileEvent(event.id, {
          create_transaction: true,
          account_id: event.account_id || accounts[0]?.id,
          amount: event.amount,
          date: getTodayLocalIso(),
          note: event.title,
        });
      }
      useFinanceRefreshStore.getState().triggerRefresh();
      await loadData();
    } catch (error) {
      Alert.alert(
        "Could not mark paid",
        error instanceof Error
          ? error.message
          : "Please try again in a moment.",
      );
    } finally {
      setBusyEventId(null);
    }
  };

  const handleDeleteEvent = (event: CalendarEventRecord) => {
    Alert.alert(
      "Delete Planned Event",
      `Remove "${event.title}" from your calendar?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await CalendarService.deleteEvent(event.id);
              useFinanceRefreshStore.getState().triggerRefresh();
              await loadData();
            } catch (error) {
              Alert.alert(
                "Could not delete",
                error instanceof Error ? error.message : "Please try again.",
              );
            }
          },
        },
      ],
    );
  };

  const handlePayBill = async (bill: RecurringRecord) => {
    setBusyEventId(bill.id);
    try {
      await RecurringService.pay(bill.id, {
        amount: bill.amount,
        account_id: bill.account_id || accounts[0]?.id,
        date: getTodayLocalIso(),
        note: bill.note || "Recurring Bill",
      });
      useFinanceRefreshStore.getState().triggerRefresh();
      await loadData();
    } catch (error) {
      Alert.alert(
        "Could not pay bill",
        error instanceof Error ? error.message : "Please try again.",
      );
    } finally {
      setBusyEventId(null);
    }
  };

  const handleDeleteBill = (bill: RecurringRecord) => {
    Alert.alert(
      "Delete Recurring Bill",
      `Stop tracking "${bill.note || "Recurring Bill"}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await RecurringService.delete(bill.id);
              useFinanceRefreshStore.getState().triggerRefresh();
              await loadData();
            } catch (error) {
              Alert.alert(
                "Could not delete",
                error instanceof Error ? error.message : "Please try again.",
              );
            }
          },
        },
      ],
    );
  };

  const totalMonthlyBills = useMemo(
    () =>
      bills.reduce(
        (sum, bill) =>
          sum + normalizeRecurringMonthlyAmount(bill.amount, bill.frequency),
        0,
      ),
    [bills],
  );

  return {
    viewMode,
    setViewMode,
    displayMode,
    setDisplayMode,
    calendarYear,
    calendarMonth,
    selectedDate,
    setSelectedDate,
    periodLabel,
    isLoading,
    loadError,
    projection,
    events,
    bills,
    incomeSources,
    accounts,
    categories,
    busyEventId,
    totalMonthlyBills,
    loadData,
    handleStepPeriod,
    handleReconcileEvent,
    handleDeleteEvent,
    handlePayBill,
    handleDeleteBill,
  };
}
