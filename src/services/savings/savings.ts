import apiClient from "../core/apiClient";

export interface SavingGoalPayload {
  id?: string;
  name: string;
  target_amount: number;
  current_amount: number;
  color?: string;
  icon?: string;
  is_shared?: boolean;
}

export const SavingsService = {
  getAll: async (): Promise<any[]> => {
    return apiClient.get("/savings");
  },
  create: async (payload: SavingGoalPayload): Promise<any> => {
    return apiClient.post("/savings", payload);
  },
  update: async (payload: SavingGoalPayload): Promise<any> => {
    return apiClient.put(`/savings?id=${payload.id}`, payload);
  },
  delete: async (payload: { id: string }): Promise<any> => {
    return apiClient.delete(`/savings?id=${payload.id}`);
  },
};
