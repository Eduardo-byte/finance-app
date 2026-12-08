import apiClient from "../core/apiClient";
import { DashboardViewMode } from "../dashboard/dashboard";

export type SavingGoalType =
  | "emergency_fund"
  | "holiday"
  | "general"
  | "vehicle"
  | "annual_mot"
  | "christmas"
  | "house_deposit"
  | "custom";

export type SavingContributionReasonKind =
  | "goal_transfer"
  | "emergency_use"
  | "ordinary_spending_cover";

export interface SavingGoalRecord {
  id: string;
  user_id?: string;
  name: string;
  target_amount: number;
  current_amount: number;
  target_date?: string | null;
  icon?: string | null;
  color?: string | null;
  is_shared?: boolean;
  goal_type?: SavingGoalType | string | null;
  is_protected?: boolean | null;
  priority?: number | null;
  monthly_contribution_minor?: number | null;
  monthly_contribution?: number | null;
  linked_account_id?: string | null;
  created_at?: string;
}

export interface SavingGoalPayload {
  id?: string;
  name: string;
  target_amount: number;
  current_amount?: number;
  target_date?: string | null;
  color?: string | null;
  icon?: string | null;
  is_shared?: boolean;
  goal_type?: SavingGoalType;
  is_protected?: boolean;
  priority?: number;
  monthly_contribution?: number;
  linked_account_id?: string | null;
}

export interface SavingContributionRecord {
  id: string;
  goal_id: string;
  user_id?: string;
  amount_minor: number;
  amount?: number;
  reason_kind: SavingContributionReasonKind | string;
  note?: string | null;
  created_at: string;
}

export interface SavingsGoalResilienceItem {
  id: string;
  name: string;
  goalType: SavingGoalType;
  isProtected: boolean;
  isShared: boolean;
  priority: number;
  linkedAccountId: string | null;
  currentAmountMinor: number;
  currentAmount: number;
  targetAmountMinor: number;
  targetAmount: number;
  remainingAmountMinor: number;
  remainingAmount: number;
  progressPercent: number;
  monthlyContributionMinor: number;
  monthlyContribution: number;
  estimatedMonthsToTarget: number | null;
  targetDate: string | null;
}

export interface SavingsResilienceResponse {
  viewMode: DashboardViewMode;
  asOfDate: string;
  totalSavingsMinor: number;
  totalSavings: number;
  protectedSavingsMinor: number;
  protectedSavings: number;
  allocatedSavingsMinor: number;
  allocatedSavings: number;
  unallocatedSavingsMinor: number;
  unallocatedSavings: number;
  essentialMonthlyExpensesMinor: number;
  essentialMonthlyExpenses: number;
  emergencyFundCoverageMonths: number | null;
  totalSavingsCoverageMonths: number | null;
  threeMonthTargetMinor: number;
  threeMonthTarget: number;
  threeMonthGapMinor: number;
  threeMonthGap: number;
  sixMonthTargetMinor: number;
  sixMonthTarget: number;
  sixMonthGapMinor: number;
  sixMonthGap: number;
  plannedMonthlySavingsMinor: number;
  plannedMonthlySavings: number;
  actualMonthlyContributionsMinor: number;
  actualMonthlyContributions: number;
  actualMonthlyWithdrawalsMinor: number;
  actualMonthlyWithdrawals: number;
  actualNetMonthlySavingsMinor: number;
  actualNetMonthlySavings: number;
  monthlySavingsVarianceMinor: number;
  monthlySavingsVariance: number;
  repeatedEmergencyWithdrawalDetected: boolean;
  recentEmergencyWithdrawalCount: number;
  recentEmergencyWithdrawalTotalMinor: number;
  recentEmergencyWithdrawalTotal: number;
  ordinarySpendingCoverCount: number;
  ordinarySpendingCoverTotalMinor: number;
  ordinarySpendingCoverTotal: number;
  resilienceNotice: string | null;
  goals: SavingsGoalResilienceItem[];
}

export interface ContributeSavingPayload {
  amount: number;
  from_account_id?: string | null;
  date?: string;
  note?: string | null;
}

export interface WithdrawSavingPayload {
  amount: number;
  from_account_id?: string | null;
  to_account_id?: string | null;
  reason_kind?: SavingContributionReasonKind;
  date?: string;
  note?: string | null;
}

export interface SavingTransferActionResponse {
  goal: SavingGoalRecord;
  contribution: SavingContributionRecord;
  transferTransactionId?: string | null;
}

export const SavingsService = {
  getAll: async (): Promise<SavingGoalRecord[]> => {
    return apiClient.get("/savings");
  },

  getResilience: async (
    view: DashboardViewMode = "personal",
  ): Promise<SavingsResilienceResponse> => {
    const query = new URLSearchParams({ view });
    return apiClient.get(`/savings/resilience?${query.toString()}`);
  },

  getContributions: async (id: string): Promise<SavingContributionRecord[]> => {
    return apiClient.get(`/savings/${encodeURIComponent(id)}/contributions`);
  },

  create: async (payload: SavingGoalPayload): Promise<SavingGoalRecord> => {
    return apiClient.post("/savings", payload);
  },

  update: async (payload: SavingGoalPayload): Promise<SavingGoalRecord> => {
    return apiClient.put(
      `/savings?id=${encodeURIComponent(payload.id || "")}`,
      payload,
    );
  },

  delete: async (payload: { id: string }): Promise<{ success: boolean }> => {
    return apiClient.delete(`/savings?id=${encodeURIComponent(payload.id)}`);
  },

  contribute: async (
    id: string,
    payload: ContributeSavingPayload,
  ): Promise<SavingTransferActionResponse> => {
    return apiClient.post(
      `/savings/${encodeURIComponent(id)}/contribute`,
      payload,
    );
  },

  withdraw: async (
    id: string,
    payload: WithdrawSavingPayload,
  ): Promise<SavingTransferActionResponse> => {
    return apiClient.post(
      `/savings/${encodeURIComponent(id)}/withdraw`,
      payload,
    );
  },
};
