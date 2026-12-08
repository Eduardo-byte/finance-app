import apiClient from "../core/apiClient";

export interface SettlementRecord {
  id: string;
  household_id?: string | null;
  from_user_id: string;
  to_user_id: string;
  from_account_id?: string | null;
  to_account_id?: string | null;
  amount_minor: number;
  amount: number;
  settled_at: string;
  note?: string | null;
  created_at?: string;
}

export interface CreateSettlementPayload {
  from_user_id?: string | null;
  to_user_id?: string | null;
  from_account_id?: string | null;
  to_account_id?: string | null;
  amount?: number;
  amount_minor?: number;
  settled_at?: string | null;
  note?: string | null;
}

export const SettlementsService = {
  getAll: async (): Promise<SettlementRecord[]> => {
    return apiClient.get("/settlements");
  },

  create: async (
    payload: CreateSettlementPayload,
  ): Promise<SettlementRecord> => {
    return apiClient.post("/settlements", payload);
  },

  delete: async (id: string): Promise<{ success: boolean }> => {
    return apiClient.delete(`/settlements?id=${encodeURIComponent(id)}`);
  },
};
