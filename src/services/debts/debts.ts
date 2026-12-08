import apiClient from "../core/apiClient";
import { DashboardViewMode } from "../dashboard/dashboard";

export type DebtType =
  | "credit_card"
  | "personal_loan"
  | "vehicle_finance"
  | "interest_free_instalment"
  | "bnpl"
  | "family_loan"
  | "overdraft"
  | "other";

export type RepaymentStructure = "revolving" | "fixed_term";
export type DebtOwnerScope = "personal" | "household";
export type DebtStatus = "active" | "paid_off" | "transferred" | "closed";
export type DebtStatusFilter = DebtStatus | "all";
export type DebtPaymentKind =
  | "scheduled"
  | "overpayment"
  | "partial"
  | "settlement"
  | "balance_transfer";
export type PromoWarningWindow = "7d" | "30d" | "60d" | "90d" | null;

export interface DebtComputedMetrics {
  effectiveMonthlyPaymentMinor: number;
  effectiveMonthlyPayment: number;
  nextPaymentDueDate: string | null;
  utilizationPercent: number | null;
  isPromoActive: boolean;
  daysUntilPromoExpiry: number | null;
  monthsUntilPromoExpiry: number | null;
  requiredMonthlyToClearPromoMinor: number | null;
  requiredMonthlyToClearPromo: number | null;
  remainingBalanceAtPromoExpiryMinor: number | null;
  remainingBalanceAtPromoExpiry: number | null;
  willClearBeforePromoExpiry: boolean | null;
  promoWarningWindow: PromoWarningWindow;
  isPaymentInsufficientForInterest: boolean;
  remainingMonths: number | null;
  projectedPayoffDate: string | null;
  estimatedTotalInterestMinor: number | null;
  estimatedTotalInterest: number | null;
  estimatedTotalPayoffCostMinor: number | null;
  estimatedTotalPayoffCost: number | null;
  monthlyDisposableRecoveredMinor: number;
  monthlyDisposableRecovered: number;
}

export interface DebtRecord {
  id: string;
  user_id: string;
  linked_account_id?: string | null;
  linked_account_name?: string | null;
  creditor: string;
  debt_type: DebtType;
  repayment_structure: RepaymentStructure;
  owner_scope: DebtOwnerScope;
  original_amount_minor: number;
  original_amount: number;
  outstanding_balance_minor: number;
  outstanding_balance: number;
  credit_limit_minor?: number | null;
  credit_limit?: number | null;
  apr_bps: number;
  apr_percent: number;
  promo_apr_bps?: number | null;
  promo_apr_percent?: number | null;
  promo_expiry_date?: string | null;
  min_monthly_payment_minor: number;
  min_monthly_payment: number;
  agreed_monthly_payment_minor: number;
  agreed_monthly_payment: number;
  payment_day?: number | null;
  expected_completion_date?: string | null;
  early_settlement_minor?: number | null;
  early_settlement?: number | null;
  transfer_fee_bps?: number | null;
  status: DebtStatus;
  notes?: string | null;
  created_at?: string;
  updated_at?: string;
  metrics: DebtComputedMetrics;
}

export interface DebtPaymentRecord {
  id: string;
  debt_id: string;
  user_id: string;
  payment_date: string;
  payment_kind: DebtPaymentKind;
  total_minor: number;
  total: number;
  principal_minor: number;
  principal: number;
  interest_minor: number;
  interest: number;
  fee_minor: number;
  fee: number;
  linked_transaction_id?: string | null;
  note?: string | null;
}

export interface DebtDetailResponse extends DebtRecord {
  payments: DebtPaymentRecord[];
}

export interface DebtPromoDeadlineSummary {
  debtId: string;
  creditor: string;
  ownerScope: DebtOwnerScope;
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
  promoWarningWindow: PromoWarningWindow;
}

export interface DebtPayoffMilestone {
  debtId: string;
  creditor: string;
  debtType: DebtType;
  repaymentStructure: RepaymentStructure;
  ownerScope: DebtOwnerScope;
  completionDate: string;
  remainingMonths: number;
  monthlyDisposableRecoveredMinor: number;
  monthlyDisposableRecovered: number;
}

export interface DebtPortfolioSummary {
  viewMode: DashboardViewMode;
  asOfDate: string;
  activeCount: number;
  paidOffCount: number;
  totalOutstandingMinor: number;
  totalOutstanding: number;
  revolvingOutstandingMinor: number;
  revolvingOutstanding: number;
  fixedTermOutstandingMinor: number;
  fixedTermOutstanding: number;
  monthlyDebtCommitmentsMinor: number;
  monthlyDebtCommitments: number;
  totalEstimatedInterestMinor: number;
  totalEstimatedInterest: number;
  upcomingPromoDeadlines: DebtPromoDeadlineSummary[];
  upcomingPayoffMilestones: DebtPayoffMilestone[];
  debts: DebtRecord[];
}

export interface CreateDebtPayload {
  linked_account_id?: string | null;
  creditor: string;
  debt_type?: DebtType;
  repayment_structure?: RepaymentStructure;
  owner_scope?: DebtOwnerScope;
  original_amount?: number;
  outstanding_balance?: number;
  credit_limit?: number | null;
  apr_percent?: number;
  promo_apr_percent?: number | null;
  promo_expiry_date?: string | null;
  min_monthly_payment?: number;
  agreed_monthly_payment?: number;
  payment_day?: number | null;
  expected_completion_date?: string | null;
  early_settlement?: number | null;
  transfer_fee_percent?: number | null;
  status?: DebtStatus;
  notes?: string | null;
}

export type UpdateDebtPayload = Partial<CreateDebtPayload>;

export interface RecordDebtPaymentPayload {
  amount: number;
  payment_kind?: DebtPaymentKind;
  payment_date?: string;
  from_account_id?: string | null;
  create_transaction?: boolean;
  note?: string | null;
}

export interface MarkDebtPaidPayload {
  payment_date?: string;
  note?: string | null;
  record_final_payment?: boolean;
  from_account_id?: string | null;
}

export interface SimulateBalanceTransferPayload {
  debt_id?: string | null;
  creditor?: string;
  outstanding_balance?: number;
  current_apr_percent?: number;
  current_promo_apr_percent?: number | null;
  current_promo_expiry_date?: string | null;
  current_monthly_payment?: number;
  transfer_fee_percent?: number;
  new_promo_apr_percent?: number;
  new_promo_months?: number;
  post_promo_apr_percent?: number | null;
  planned_monthly_payment?: number | null;
  available_savings?: number | null;
  protected_emergency_savings?: number | null;
  monthly_disposable_income?: number | null;
}

export interface BalanceTransferOfferSummary {
  originalBalanceMinor: number;
  originalBalance: number;
  transferFeeBps: number;
  transferFeePercent: number;
  transferFeeMinor: number;
  transferFee: number;
  newOutstandingBalanceMinor: number;
  newOutstandingBalance: number;
  newPromoAprBps: number;
  newPromoAprPercent: number;
  newPromoMonths: number;
  newPromoExpiryDate: string;
  postPromoAprBps: number;
  postPromoAprPercent: number;
  requiredMonthlyToClearPromoMinor: number;
  requiredMonthlyToClearPromo: number;
  plannedMonthlyPaymentMinor: number;
  plannedMonthlyPayment: number;
  willClearBeforeNewPromoExpiry: boolean;
  remainingBalanceAtNewPromoExpiryMinor: number;
  remainingBalanceAtNewPromoExpiry: number;
  isPaymentInsufficientPostPromo: boolean;
  projectedPayoffMonths: number | null;
  projectedPayoffDate: string | null;
  estimatedTotalInterestMinor: number | null;
  estimatedTotalInterest: number | null;
  totalEstimatedCostMinor: number | null;
  totalEstimatedCost: number | null;
  netCostAbovePrincipalMinor: number | null;
  netCostAbovePrincipal: number | null;
  monthlyCashflowDeltaMinor: number;
  monthlyCashflowDelta: number;
  savingsImpactMinor: number;
  savingsImpact: number;
}

export interface BalanceTransferSimulationResult {
  mutatedRealData: false;
  asOfDate: string;
  sourceDebtId: string | null;
  creditor: string;
  transferOffer: BalanceTransferOfferSummary;
  comparisons: {
    keepCurrentPath: {
      currentMonthlyPayment: number;
      remainingMonths: number | null;
      projectedPayoffDate: string | null;
      isPaymentInsufficientForInterest: boolean;
      estimatedTotalInterest: number | null;
      totalEstimatedCost: number | null;
      netSavingsByTransferring: number | null;
    };
    balanceTransfer: {
      transferFee: number;
      estimatedPostPromoInterest: number | null;
      netCostAbovePrincipal: number | null;
      totalEstimatedCost: number | null;
      requiredMonthlyPayment: number;
      plannedMonthlyPayment: number;
      monthlyCashflowDelta: number;
      savingsImpact: number;
      willClearBeforeNewPromoExpiry: boolean;
    };
    payOffFromSavings: {
      upfrontCashRequired: number;
      availableSavings: number;
      protectedEmergencySavings: number;
      nonEmergencySavings: number;
      canAffordFromTotalSavings: boolean;
      canAffordWithoutTouchingEmergencyFund: boolean;
      remainingSavingsAfterPayoff: number;
      emergencyFundShortfall: number;
      totalInterestAndFeeCost: number;
      monthlyCashflowFreed: number;
      costSavedVsTransfer: number | null;
    };
    payOffFromMonthlyIncome: {
      targetMonths: number;
      requiredMonthlyPayment: number;
      estimatedTotalInterest: number;
      totalEstimatedCost: number;
      monthlyCashflowDelta: number;
      isAffordableWithinDisposable: boolean | null;
      costDeltaVsTransfer: number | null;
    };
  };
  unconfirmedAssumptions: string[];
}

export const DebtsService = {
  getAll: async (params?: {
    view?: DashboardViewMode;
    status?: DebtStatusFilter;
  }): Promise<DebtRecord[]> => {
    const query = new URLSearchParams();
    if (params?.view) query.set("view", params.view);
    if (params?.status) query.set("status", params.status);
    const suffix = query.toString() ? `?${query.toString()}` : "";
    return (await apiClient.get(`/debts${suffix}`)) as unknown as DebtRecord[];
  },

  getSummary: async (
    view: DashboardViewMode = "personal",
  ): Promise<DebtPortfolioSummary> => {
    return (await apiClient.get(
      `/debts/summary?view=${encodeURIComponent(view)}`,
    )) as unknown as DebtPortfolioSummary;
  },

  getById: async (id: string): Promise<DebtDetailResponse> => {
    return (await apiClient.get(
      `/debts/${encodeURIComponent(id)}`,
    )) as unknown as DebtDetailResponse;
  },

  create: async (payload: CreateDebtPayload): Promise<DebtRecord> => {
    return (await apiClient.post("/debts", payload)) as unknown as DebtRecord;
  },

  update: async (
    id: string,
    payload: UpdateDebtPayload,
  ): Promise<DebtRecord> => {
    return (await apiClient.put(
      `/debts/${encodeURIComponent(id)}`,
      payload,
    )) as unknown as DebtRecord;
  },

  delete: async (id: string): Promise<{ success: boolean }> => {
    return (await apiClient.delete(
      `/debts/${encodeURIComponent(id)}`,
    )) as unknown as { success: boolean };
  },

  recordPayment: async (
    id: string,
    payload: RecordDebtPaymentPayload,
  ): Promise<{ debt: DebtRecord; payment: DebtPaymentRecord }> => {
    return (await apiClient.post(
      `/debts/${encodeURIComponent(id)}/payments`,
      payload,
    )) as unknown as { debt: DebtRecord; payment: DebtPaymentRecord };
  },

  markPaidOff: async (
    id: string,
    payload: MarkDebtPaidPayload = {},
  ): Promise<DebtRecord> => {
    return (await apiClient.post(
      `/debts/${encodeURIComponent(id)}/mark-paid`,
      payload,
    )) as unknown as DebtRecord;
  },

  simulateBalanceTransfer: async (
    payload: SimulateBalanceTransferPayload,
  ): Promise<BalanceTransferSimulationResult> => {
    return (await apiClient.post(
      "/debts/simulate-balance-transfer",
      payload,
    )) as unknown as BalanceTransferSimulationResult;
  },
};
