import apiClient from "../core/apiClient";

export type TransactionType = "expense" | "income" | "transfer" | "refund";

export type ResponsibilityType =
  | "personal"
  | "agreed_responsibility"
  | "reimbursable_split";

export type AllocationMode = "mine" | "equal_split" | "partner" | "custom";

export type TransactionScope = "shared" | "household" | "private";

export type TransactionStatus = "posted" | "pending";

export interface TransactionAllocationInput {
  user_id: string;
  amount_minor?: number;
  amount?: number;
}

export interface TransactionRecord {
  id: string;
  user_id?: string;
  account_id: string;
  transfer_to_account_id?: string | null;
  linked_recurring_id?: string | null;
  linked_planned_event_id?: string | null;
  category_id?: string | null;
  amount: number;
  amount_minor?: number;
  type: TransactionType;
  expense_nature?: string | null;
  date: string;
  note?: string | null;
  scope?: TransactionScope;
  is_hidden?: boolean;
  status?: TransactionStatus;
  responsibility_type?: ResponsibilityType;
  paid_by_id?: string | null;
  created_by_id?: string | null;
  categories?: {
    name?: string | null;
    icon?: string | null;
  } | null;
  accounts?: {
    name?: string | null;
  } | null;
  transfer_to_account?: {
    name?: string | null;
  } | null;
  allocations?: {
    user_id: string;
    amount_minor: number;
  }[];
}

export interface TransactionPayload {
  id?: string;
  account_id: string;
  category_id?: string | null;
  amount: number;
  type: TransactionType;
  date: string;
  note?: string | null;
  expense_nature?: string | null;
  scope?: TransactionScope;
  is_hidden?: boolean;
  status?: TransactionStatus;
  responsibility_type?: ResponsibilityType;
  paid_by_id?: string | null;
  allocation_mode?: AllocationMode;
  allocations?: TransactionAllocationInput[];
  transfer_to_account_id?: string | null;
}

export const TransactionsService = {
  getAll: async (payload: {
    month: string;
    year: string;
  }): Promise<TransactionRecord[]> => {
    const month = encodeURIComponent(payload.month);
    const year = encodeURIComponent(payload.year);
    return apiClient.get(`/transactions?month=${month}&year=${year}`);
  },
  create: async (payload: TransactionPayload): Promise<TransactionRecord> => {
    return apiClient.post("/transactions", payload);
  },
  update: async (payload: TransactionPayload): Promise<TransactionRecord> => {
    return apiClient.put("/transactions", payload);
  },
  delete: async (payload: { id: string }): Promise<{ success: boolean }> => {
    return apiClient.delete(
      `/transactions?id=${encodeURIComponent(payload.id)}`,
    );
  },
};
