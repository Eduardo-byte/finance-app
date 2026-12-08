import apiClient from "../core/apiClient";

export type AccountPurpose =
  | "spending"
  | "savings"
  | "emergency_fund"
  | "credit_card"
  | "investment";

export type AccountInstitution =
  | "hsbc"
  | "chase"
  | "revolut"
  | "lloyds"
  | "monzo"
  | "other";

export interface AccountRecord {
  id: string;
  user_id?: string;
  name: string;
  type: string;
  balance: number;
  balance_minor?: number;
  is_joint?: boolean;
  included_in_safe_to_spend?: boolean;
  account_purpose?: AccountPurpose;
  credit_limit_minor?: number;
  overdraft_limit_minor?: number;
  institution?: AccountInstitution | null;
  created_at?: string;
}

export interface AccountPayload {
  id?: string;
  name: string;
  type: string;
  balance: number;
  is_joint?: boolean;
  included_in_safe_to_spend?: boolean;
  account_purpose?: AccountPurpose;
  credit_limit_minor?: number;
  overdraft_limit_minor?: number;
  institution?: AccountInstitution | null;
}

export const AccountsService = {
  getAll: async (): Promise<AccountRecord[]> => {
    return apiClient.get("/accounts");
  },
  create: async (payload: AccountPayload): Promise<AccountRecord> => {
    return apiClient.post("/accounts", payload);
  },
  update: async (payload: AccountPayload): Promise<AccountRecord> => {
    return apiClient.put("/accounts", payload);
  },
  delete: async (payload: { id: string }): Promise<{ success: boolean }> => {
    return apiClient.delete(`/accounts?id=${encodeURIComponent(payload.id)}`);
  },
};
