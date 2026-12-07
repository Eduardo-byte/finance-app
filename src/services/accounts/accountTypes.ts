import apiClient from "../core/apiClient";

export interface AccountTypePayload {
  id?: string;
  name: string;
}

export const AccountTypesService = {
  getAll: async (): Promise<any[]> => {
    return apiClient.get("/account-types");
  },
  create: async (payload: AccountTypePayload): Promise<any> => {
    return apiClient.post("/account-types", payload);
  },
  update: async (payload: AccountTypePayload): Promise<any> => {
    return apiClient.put(`/account-types/${payload.id}`, payload);
  },
  delete: async (payload: { id: string }): Promise<any> => {
    return apiClient.delete(`/account-types/${payload.id}`);
  },
};
