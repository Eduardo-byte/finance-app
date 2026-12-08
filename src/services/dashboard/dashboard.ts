import apiClient from "../core/apiClient";

export type DashboardViewMode = "personal" | "household";
export type DashboardCycleMode = "payday" | "calendar";

export interface DashboardCycleWindow {
  mode: DashboardCycleMode;
  cycleStartDate: string;
  cycleEndDate: string;
  nextPaydayDate: string;
  daysUntilPayday: number;
  paydayProgress: number;
}

export interface SafeToSpendBreakdownItem {
  key: string;
  label: string;
  amountMinor: number;
  amount: number;
  sign: "+" | "-" | "=";
  detail?: string;
}

export interface DashboardLiquidityMetrics {
  totalBudgeted: number;
  budgetSpent: number;
  budgetRemaining: number;
  budgetUtilizationPercent: number;
  cycleProgressPercent: number;
  isBufferProtected: boolean;
  bufferShortfall: number;
  projectedOverdraftRisk: boolean;
  paidBillsCount: number;
  outstandingBillsCount: number;
  fixedCommitmentsTotal: number;
  disposableAfterFixed: number;
  disposableAfterVariableBudgets: number;
  disposableAfterSavings: number;
}

export interface DashboardPromoDeadlineSummary {
  debtId: string;
  creditor: string;
  ownerScope: string;
  promoExpiryDate: string;
  daysUntilPromoExpiry: number;
  monthsUntilPromoExpiry: number;
  outstandingBalanceMinor: number;
  outstandingBalance: number;
  currentMonthlyPaymentMinor: number;
  currentMonthlyPayment: number;
  requiredMonthlyToClearPromoMinor: number;
  requiredMonthlyToClearPromo: number;
  remainingBalanceAtPromoExpiryMinor: number;
  remainingBalanceAtPromoExpiry: number;
  willClearBeforePromoExpiry: boolean;
  standardAprBps: number;
  promoWarningWindow: "7d" | "30d" | "60d" | "90d" | null;
}

export interface DashboardPayoffMilestone {
  debtId: string;
  creditor: string;
  debtType: string;
  repaymentStructure: string;
  ownerScope: string;
  completionDate: string;
  remainingMonths: number;
  monthlyDisposableRecoveredMinor: number;
  monthlyDisposableRecovered: number;
}

export interface DashboardDebtSummary {
  activeCount: number;
  totalOutstanding: number;
  monthlyDebtCommitments: number;
  upcomingPromoDeadlines: DashboardPromoDeadlineSummary[];
  upcomingPayoffMilestones: DashboardPayoffMilestone[];
}

export interface DashboardSavingsResilienceSummary {
  totalSavings: number;
  protectedSavings: number;
  allocatedSavings: number;
  unallocatedSavings: number;
  emergencyFundCoverageMonths: number | null;
  repeatedEmergencyWithdrawalDetected: boolean;
  resilienceNotice: string | null;
}

export interface DashboardUpcomingBill {
  id: string;
  name: string;
  amount: number;
  dueDate: string;
  frequency: string;
}

export interface DashboardRecentTransaction {
  id: string;
  type: "income" | "expense" | "refund" | "transfer" | "settlement";
  amount: number;
  date: string;
  note?: string | null;
  categories?:
    | { name: string; icon?: string | null }
    | { name: string; icon?: string | null }[]
    | null;
  accounts?: { name: string } | { name: string }[] | null;
}

export interface DashboardPartnerDebt {
  netOwedToMe: number;
  partnerName: string | null;
}

export interface DashboardSummaryResponse {
  viewMode: DashboardViewMode;
  cycleWindow?: DashboardCycleWindow;
  totalBalance: number;
  safeToSpendBalance: number;
  excludedNonSpendableBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  safeToSpend: number;
  availableCashToday: number;
  committedBeforePayday: number;
  safeToSpendToday: number;
  projectedBeforePayday: number;
  projectedAfterPayday: number;
  safeToSpendBreakdown: SafeToSpendBreakdownItem[];
  liquidityMetrics: DashboardLiquidityMetrics;
  daysUntilPayday?: number;
  paydayProgress?: number;
  nextPaydayDate?: string;
  insights: string[];
  pageInsights?: Record<string, string>;
  upcomingBills: DashboardUpcomingBill[];
  recentTransactions: DashboardRecentTransaction[];
  partnerDebt?: DashboardPartnerDebt;
  debtSummary?: DashboardDebtSummary;
  emergencyFundMonths: number | null;
  savingsResilienceSummary?: DashboardSavingsResilienceSummary | null;
}

export interface DashboardSummaryParams {
  showAiInsights?: string | boolean;
  view?: DashboardViewMode;
  cycle?: DashboardCycleMode;
}

export const DashboardService = {
  getStats: async (payload: { showAiInsights: string }): Promise<any> => {
    const query = new URLSearchParams({
      showAiInsights: payload.showAiInsights,
    });
    return apiClient.get(`/dashboard/stats?${query.toString()}`);
  },
  getSummary: async (
    payload: DashboardSummaryParams = {},
  ): Promise<DashboardSummaryResponse> => {
    const query = new URLSearchParams();
    if (payload.showAiInsights !== undefined) {
      query.set("showAiInsights", String(payload.showAiInsights));
    }
    if (payload.view) {
      query.set("view", payload.view);
    }
    if (payload.cycle) {
      query.set("cycle", payload.cycle);
    }
    const queryString = query.toString();
    return apiClient.get(
      queryString ? `/dashboard/summary?${queryString}` : "/dashboard/summary",
    );
  },
};
