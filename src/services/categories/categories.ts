import apiClient from "../core/apiClient";

export type CategoryType = "income" | "expense";
export type CategoryExpenseKind = "fixed" | "variable";
export type CategoryPriority = "essential" | "discretionary";

export interface CategoryRecord {
  id: string;
  user_id?: string;
  name: string;
  type: CategoryType | string;
  icon?: string | null;
  default_expense_kind?: CategoryExpenseKind;
  default_priority?: CategoryPriority;
  created_at?: string;
}

export interface CategoryPayload {
  id?: string;
  name: string;
  type: CategoryType;
  icon?: string;
  default_expense_kind?: CategoryExpenseKind;
  default_priority?: CategoryPriority;
}

export const CategoriesService = {
  getAll: async (): Promise<CategoryRecord[]> => {
    return apiClient.get("/categories");
  },
  create: async (payload: CategoryPayload): Promise<CategoryRecord> => {
    return apiClient.post("/categories", payload);
  },
  update: async (payload: CategoryPayload): Promise<CategoryRecord> => {
    return apiClient.put("/categories", payload);
  },
  delete: async (payload: { id: string }): Promise<{ success: boolean }> => {
    return apiClient.delete(`/categories?id=${encodeURIComponent(payload.id)}`);
  },
};
