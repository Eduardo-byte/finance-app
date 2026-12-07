import apiClient from "../core/apiClient";

export interface ExpenseNaturePayload {
  id?: string;
  name: string;
}

export const ExpenseNaturesService = {
  getAll: async (): Promise<any[]> => {
    return apiClient.get("/expense-natures");
  },
  create: async (payload: ExpenseNaturePayload): Promise<any> => {
    return apiClient.post("/expense-natures", payload);
  },
  update: async (payload: ExpenseNaturePayload): Promise<any> => {
    return apiClient.put(`/expense-natures/${payload.id}`, payload);
  },
  delete: async (payload: { id: string }): Promise<any> => {
    return apiClient.delete(`/expense-natures/${payload.id}`);
  },
};
