import apiClient from "../core/apiClient";

export type ForecastViewMode = "personal" | "household";
export type ForecastAssumptionMode = "optimistic" | "expected" | "conservative";
export type ForecastHorizonMonths = 3 | 6 | 12 | 24;
export type ForecastVariableBaselineSource =
  | "budgets"
  | "historical_average"
  | "none";

export type ForecastMilestoneType =
  | "loan_completion"
  | "promo_expiry"
  | "savings_goal_reached"
  | "cash_shortage"
  | "below_buffer";

export interface ForecastMilestone {
  type: ForecastMilestoneType;
  date: string;
  month: string;
  title: string;
  detail: string;
  entityId: string | null;
  amountMinor: number;
  amount: number;
  monthlyDisposableRecoveredMinor?: number;
  monthlyDisposableRecovered?: number;
  standardAprBps?: number;
}

export interface ForecastDerivationLine {
  key: string;
  label: string;
  category:
    | "opening"
    | "income"
    | "fixed_expense"
    | "debt"
    | "variable"
    | "one_off"
    | "savings"
    | "summary";
  amountMinor: number;
  amount: number;
  sign: "+" | "-" | "=";
  detail?: string;
}

export interface ForecastMonthPoint {
  month: string;
  monthIndex: number;
  startDate: string;
  endDate: string;
  isPartialMonth: boolean;
  temporaryBudgetPlanApplied: string | null;
  openingSpendableBalanceMinor: number;
  openingSpendableBalance: number;
  closingSpendableBalanceMinor: number;
  closingSpendableBalance: number;
  openingSavingsBalanceMinor: number;
  openingSavingsBalance: number;
  closingSavingsBalanceMinor: number;
  closingSavingsBalance: number;
  openingDebtBalanceMinor: number;
  openingDebtBalance: number;
  closingDebtBalanceMinor: number;
  closingDebtBalance: number;
  netFinancialPositionMinor: number;
  netFinancialPosition: number;
  expectedIncomeMinor: number;
  expectedIncome: number;
  fixedExpensesMinor: number;
  fixedExpenses: number;
  debtRepaymentsMinor: number;
  debtRepayments: number;
  debtPrincipalPaidMinor: number;
  debtPrincipalPaid: number;
  debtInterestPaidMinor: number;
  debtInterestPaid: number;
  totalFixedCommitmentsMinor: number;
  totalFixedCommitments: number;
  variableSpendingMinor: number;
  variableSpending: number;
  oneOffPlannedExpensesMinor: number;
  oneOffPlannedExpenses: number;
  savingsContributionsMinor: number;
  savingsContributions: number;
  disposableBeforeVariableMinor: number;
  disposableBeforeVariable: number;
  disposableAfterVariableMinor: number;
  disposableAfterVariable: number;
  disposableAfterSavingsMinor: number;
  disposableAfterSavings: number;
  monthlyDisposableIncomeMinor: number;
  monthlyDisposableIncome: number;
  disposableIncomeDeltaFromPriorMonthMinor: number | null;
  disposableIncomeDeltaFromPriorMonth: number | null;
  netCashflowMinor: number;
  netCashflow: number;
  lowestDailyBalanceMinor: number;
  lowestDailyBalance: number;
  lowestDailyBalanceDate: string;
  hasCashShortage: boolean;
  belowSafeBuffer: boolean;
  cashShortageAmountMinor: number;
  cashShortageAmount: number;
  milestones: ForecastMilestone[];
  derivation: ForecastDerivationLine[];
}

export interface ForecastCashShortageSummary {
  month: string;
  date: string;
  projectedBalanceMinor: number;
  projectedBalance: number;
  shortfallMinor: number;
  shortfall: number;
}

export interface ForecastSnapshot {
  spendableBalanceMinor: number;
  spendableBalance: number;
  savingsBalanceMinor: number;
  savingsBalance: number;
  debtBalanceMinor: number;
  debtBalance: number;
  netFinancialPositionMinor: number;
  netFinancialPosition: number;
}

export interface ForecastResult {
  viewMode: ForecastViewMode;
  mode: ForecastAssumptionMode;
  startDate: string;
  endDate: string;
  monthsCount: number;
  minimumSafeBufferMinor: number;
  minimumSafeBuffer: number;
  assumptions: {
    mode: ForecastAssumptionMode;
    incomeMultiplierBps: number;
    variableSpendingMultiplierBps: number;
    plannedSavingsMultiplierBps: number;
    description: string;
    variableBaselineSource: ForecastVariableBaselineSource;
    monthlyVariableBaselineMinor: number;
    monthlyVariableBaseline: number;
    proratedFirstMonth: boolean;
  };
  startingSnapshot: ForecastSnapshot;
  endingSnapshot: ForecastSnapshot;
  summary: {
    totalExpectedIncomeMinor: number;
    totalExpectedIncome: number;
    totalFixedCommitmentsMinor: number;
    totalFixedCommitments: number;
    totalVariableSpendingMinor: number;
    totalVariableSpending: number;
    totalOneOffPlannedMinor: number;
    totalOneOffPlanned: number;
    totalSavingsContributionsMinor: number;
    totalSavingsContributions: number;
    totalDebtPrincipalPaidMinor: number;
    totalDebtPrincipalPaid: number;
    totalDebtInterestPaidMinor: number;
    totalDebtInterestPaid: number;
    lowestProjectedBalanceMinor: number;
    lowestProjectedBalance: number;
    lowestProjectedBalanceDate: string;
    shortageMonthsCount: number;
    belowBufferMonthsCount: number;
    firstCashShortageDate: string | null;
    firstBelowBufferDate: string | null;
  };
  cashShortages: ForecastCashShortageSummary[];
  milestones: ForecastMilestone[];
  months: ForecastMonthPoint[];
}

export interface ForecastQueryPayload {
  months?: ForecastHorizonMonths | number;
  view?: ForecastViewMode;
  mode?: ForecastAssumptionMode;
  start_date?: string;
}

export const ForecastService = {
  getForecast: async (
    payload: ForecastQueryPayload = {},
  ): Promise<ForecastResult> => {
    const params = new URLSearchParams();
    if (payload.months !== undefined) {
      params.set("months", String(payload.months));
    }
    if (payload.view) {
      params.set("view", payload.view);
    }
    if (payload.mode) {
      params.set("mode", payload.mode);
    }
    if (payload.start_date) {
      params.set("start_date", payload.start_date);
    }
    const query = params.toString();
    return apiClient.get(query ? `/forecast?${query}` : "/forecast");
  },
};
