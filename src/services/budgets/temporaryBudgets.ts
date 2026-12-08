import apiClient from "../core/apiClient";

export type TemporaryBudgetStatus = "draft" | "active" | "archived";

export type TemporaryBudgetItemKind =
  | "override_expense"
  | "holiday_expense"
  | "travel_fixed_bill";

export interface TemporaryBudgetItemPayload {
  category_id?: string | null;
  label: string;
  item_kind: TemporaryBudgetItemKind;
  planned_amount: number;
  planned_date?: string | null;
  replaces_standard_category?: boolean;
}

export interface TemporaryBudgetItemRecord {
  id: string;
  plan_id?: string;
  category_id?: string | null;
  label: string;
  item_kind: TemporaryBudgetItemKind;
  planned_amount_minor: number;
  planned_amount: number;
  planned_date?: string | null;
  replaces_standard_category?: boolean;
}

export interface TemporaryBudgetPlan {
  id: string;
  user_id?: string;
  name: string;
  cycle_start: string;
  cycle_end: string;
  safety_buffer_minor: number;
  safety_buffer: number;
  savings_contribution_minor: number;
  savings_contribution: number;
  expected_income_override_minor?: number | null;
  expected_income_override: number | null;
  fixed_commitments_override_minor?: number | null;
  fixed_commitments_override: number | null;
  is_shared: boolean;
  status: TemporaryBudgetStatus;
  items: TemporaryBudgetItemRecord[];
  created_at?: string;
}

export interface CreateTemporaryBudgetPayload {
  name: string;
  cycle_start: string;
  cycle_end: string;
  safety_buffer?: number;
  savings_contribution?: number;
  expected_income_override?: number | null;
  fixed_commitments_override?: number | null;
  is_shared?: boolean;
  status?: TemporaryBudgetStatus;
  items?: TemporaryBudgetItemPayload[];
}

export interface UpdateTemporaryBudgetPayload {
  id: string;
  name?: string;
  cycle_start?: string;
  cycle_end?: string;
  safety_buffer?: number;
  savings_contribution?: number;
  expected_income_override?: number | null;
  fixed_commitments_override?: number | null;
  is_shared?: boolean;
  status?: TemporaryBudgetStatus;
  items?: TemporaryBudgetItemPayload[];
}

export interface AffordabilityBreakdownLine {
  label: string;
  amountMinor: number;
  amount: number;
  sign: "+" | "-" | "=";
}

export interface TemporaryBudgetAffordability {
  planId: string;
  planName: string;
  cycleStart: string;
  cycleEnd: string;
  expectedIncome: number;
  baseFixedCommitments: number;
  travelFixedBills: number;
  totalFixedCommitments: number;
  unreplacedStandardVariableBudgets: number;
  temporaryOverrideExpenses: number;
  availableBeforeSavingsAndHoliday: number;
  savingsContribution: number;
  safetyBuffer: number;
  availableHolidayBudget: number;
  plannedHolidayExpenses: number;
  remainingHolidayHeadroom: number;
  isAffordable: boolean;
  replacedCategoryIds: string[];
  breakdown: AffordabilityBreakdownLine[];
  standardBudgetsModified: false;
}

export const TemporaryBudgetsService = {
  getAll: async (): Promise<TemporaryBudgetPlan[]> => {
    return apiClient.get("/temporary-budgets");
  },

  getAffordability: async (
    id: string,
  ): Promise<TemporaryBudgetAffordability> => {
    return apiClient.get(
      `/temporary-budgets/${encodeURIComponent(id)}/affordability`,
    );
  },

  create: async (
    payload: CreateTemporaryBudgetPayload,
  ): Promise<TemporaryBudgetPlan> => {
    return apiClient.post("/temporary-budgets", payload);
  },

  update: async (
    payload: UpdateTemporaryBudgetPayload,
  ): Promise<TemporaryBudgetPlan> => {
    return apiClient.put(
      `/temporary-budgets?id=${encodeURIComponent(payload.id)}`,
      payload,
    );
  },

  delete: async (id: string): Promise<{ success: boolean }> => {
    return apiClient.delete(`/temporary-budgets?id=${encodeURIComponent(id)}`);
  },
};
