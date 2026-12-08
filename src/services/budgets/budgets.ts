import apiClient from "../core/apiClient";

export type BudgetExpenseKind = "fixed" | "variable";

export interface BudgetRecord {
  id: string;
  user_id?: string;
  category_id: string;
  amount: number;
  month: number;
  year: number;
  is_shared?: boolean;
  expense_kind?: BudgetExpenseKind | string;
  categories?: { name: string } | { name: string }[] | null;
  created_at?: string;
}

export interface GetBudgetsParams {
  month?: number;
  year?: number;
}

export interface CreateBudgetPayload {
  category_id: string;
  amount: number;
  month: number;
  year: number;
  is_shared?: boolean;
  expense_kind?: BudgetExpenseKind;
}

export interface UpdateBudgetPayload {
  id: string;
  amount?: number;
  is_shared?: boolean;
  expense_kind?: BudgetExpenseKind;
}

export const BudgetsService = {
  getAll: async (params: GetBudgetsParams = {}): Promise<BudgetRecord[]> => {
    const query = new URLSearchParams();
    if (params.month !== undefined) {
      query.set("month", String(params.month));
    }
    if (params.year !== undefined) {
      query.set("year", String(params.year));
    }
    const queryString = query.toString();
    return apiClient.get(queryString ? `/budgets?${queryString}` : "/budgets");
  },

  create: async (payload: CreateBudgetPayload): Promise<BudgetRecord> => {
    return apiClient.post("/budgets", payload);
  },

  update: async (payload: UpdateBudgetPayload): Promise<BudgetRecord> => {
    return apiClient.put("/budgets", payload);
  },

  delete: async (payload: { id: string }): Promise<{ success: boolean }> => {
    return apiClient.delete(`/budgets?id=${encodeURIComponent(payload.id)}`);
  },
};
