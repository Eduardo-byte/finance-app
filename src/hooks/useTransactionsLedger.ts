import { useState, useCallback, useMemo, useRef, useEffect } from "react";
import {
  TransactionRecord,
  TransactionsService,
} from "../services/transactions/transactions";
import {
  LedgerFilterOption,
  MonthlyLedgerSummary,
  TransactionDateGroup,
  calculateMonthlySummary,
  filterTransactions,
  groupTransactionsByDate,
} from "../utils/transactionFormatting";

export interface UseTransactionsLedgerResult {
  selectedDate: Date;
  transactions: TransactionRecord[];
  filteredTransactions: TransactionRecord[];
  groupedTransactions: TransactionDateGroup[];
  summary: MonthlyLedgerSummary;
  searchQuery: string;
  activeFilter: LedgerFilterOption;
  isLoading: boolean;
  isRefreshing: boolean;
  loadError: string | null;
  setSearchQuery: (query: string) => void;
  setActiveFilter: (filter: LedgerFilterOption) => void;
  handlePrevMonth: () => void;
  handleNextMonth: () => void;
  fetchTransactions: () => Promise<void>;
  handleRefresh: () => Promise<void>;
}

export function useTransactionsLedger(): UseTransactionsLedgerResult {
  const [selectedDate, setSelectedDate] = useState<Date>(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<LedgerFilterOption>("All");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchTransactions = useCallback(async () => {
    const requestId = ++requestSeqRef.current;
    try {
      const month = String(selectedDate.getMonth() + 1);
      const year = String(selectedDate.getFullYear());
      const data = await TransactionsService.getAll({ month, year });

      if (!mountedRef.current || requestId !== requestSeqRef.current) return;

      setTransactions(Array.isArray(data) ? data : []);
      setLoadError(null);
    } catch (err: unknown) {
      if (!mountedRef.current || requestId !== requestSeqRef.current) return;
      const message =
        err instanceof Error && err.message
          ? err.message
          : "Could not load your transactions right now.";
      setLoadError(message);
    } finally {
      if (mountedRef.current && requestId === requestSeqRef.current) {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    }
  }, [selectedDate]);

  const handleRefresh = useCallback(async () => {
    setIsRefreshing(true);
    await fetchTransactions();
  }, [fetchTransactions]);

  const handlePrevMonth = useCallback(() => {
    setSelectedDate(
      (previous) => new Date(previous.getFullYear(), previous.getMonth() - 1, 1),
    );
  }, []);

  const handleNextMonth = useCallback(() => {
    setSelectedDate(
      (previous) => new Date(previous.getFullYear(), previous.getMonth() + 1, 1),
    );
  }, []);

  const filteredTransactions = useMemo(
    () => filterTransactions(transactions, searchQuery, activeFilter),
    [transactions, searchQuery, activeFilter],
  );

  const summary = useMemo(
    () => calculateMonthlySummary(filteredTransactions),
    [filteredTransactions],
  );

  const groupedTransactions = useMemo(
    () => groupTransactionsByDate(filteredTransactions),
    [filteredTransactions],
  );

  return {
    selectedDate,
    transactions,
    filteredTransactions,
    groupedTransactions,
    summary,
    searchQuery,
    activeFilter,
    isLoading,
    isRefreshing,
    loadError,
    setSearchQuery,
    setActiveFilter,
    handlePrevMonth,
    handleNextMonth,
    fetchTransactions,
    handleRefresh,
  };
}
