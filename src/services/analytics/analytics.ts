import apiClient from "../core/apiClient";

export type AnalyticsFilterMode = "my_share" | "household" | "combined";
export type AnalyticsCycleMode = "calendar" | "payday";
export type AnalyticsInsightSeverity = "info" | "notice" | "action_needed";
export type AnalyticsInsightKind =
  | "pre_payday_low_balance"
  | "overdraft_usage"
  | "repeated_emergency_withdrawal"
  | "rising_recurring_commitments"
  | "upcoming_promo_expiry"
  | "category_spike"
  | "savings_shortfall_risk";

export interface AnalyticsBreakdownSlice {
  name: string;
  value: number;
  valueMinor: number;
  color: string;
}

export interface AnalyticsTopMerchantItem {
  merchant: string;
  totalMinor: number;
  total: number;
  transactionCount: number;
  sharePercent: number;
  primaryCategory: string;
}

export interface AnalyticsInsight {
  id: string;
  kind: AnalyticsInsightKind;
  severity: AnalyticsInsightSeverity;
  title: string;
  summary: string;
  explanation: string;
  metricMinor?: number;
  metric?: number;
  comparisonMinor?: number;
  comparison?: number;
  entityId?: string | null;
}

export interface AnalyticsV2Response {
  byCategory: AnalyticsBreakdownSlice[];
  byNature: AnalyticsBreakdownSlice[];
  summary: {
    totalIncome: number;
    totalExpense: number;
    netBalance: number;
  };
  period: {
    cycleMode: AnalyticsCycleMode;
    filter: AnalyticsFilterMode;
    startDate: string;
    endDate: string;
  };
  fixedVsVariable: {
    fixedMinor: number;
    fixed: number;
    fixedPercent: number;
    variableMinor: number;
    variable: number;
    variablePercent: number;
  };
  essentialVsDiscretionary: {
    essentialMinor: number;
    essential: number;
    essentialPercent: number;
    discretionaryMinor: number;
    discretionary: number;
    discretionaryPercent: number;
  };
  topMerchants: AnalyticsTopMerchantItem[];
  cashFlowSummary: {
    totalIncomeMinor: number;
    totalIncome: number;
    totalExpenseMinor: number;
    totalExpense: number;
    monthlyDebtRepaymentsMinor: number;
    monthlyDebtRepayments: number;
    actualNetSavingsMinor: number;
    actualNetSavings: number;
    plannedMonthlySavingsMinor: number;
    plannedMonthlySavings: number;
    netCashFlowMinor: number;
    netCashFlow: number;
    averageMonthlySpendMinor: number;
    averageMonthlySpend: number;
    spendVsAverageDeltaMinor: number;
    spendVsAverageDelta: number;
    spendVsAveragePercent: number | null;
  };
  netFinancialPosition: {
    liquidSpendableMinor: number;
    liquidSpendable: number;
    totalSavingsMinor: number;
    totalSavings: number;
    totalDebtMinor: number;
    totalDebt: number;
    netPositionMinor: number;
    netPosition: number;
  };
  recurringTrend: {
    currentRecurringMinor: number;
    currentRecurring: number;
    previousAverageRecurringMinor: number;
    previousAverageRecurring: number;
    activeRecurringMonthlyBaselineMinor: number;
    activeRecurringMonthlyBaseline: number;
    changeMinor: number;
    change: number;
    changePercent: number | null;
    direction: "rising" | "stable" | "falling";
  };
  insights: AnalyticsInsight[];
}

export interface AnalyticsQueryPayload {
  month: string;
  year: string;
  filter?: AnalyticsFilterMode;
  cycle_mode?: AnalyticsCycleMode;
}

export const AnalyticsService = {
  getAnalytics: async (
    payload: AnalyticsQueryPayload,
  ): Promise<AnalyticsV2Response> => {
    const params = new URLSearchParams();
    params.set("month", payload.month);
    params.set("year", payload.year);
    if (payload.filter) {
      params.set("filter", payload.filter);
    }
    if (payload.cycle_mode) {
      params.set("cycle_mode", payload.cycle_mode);
    }
    return apiClient.get(`/analytics?${params.toString()}`);
  },
};
