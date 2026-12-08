import apiClient from "../core/apiClient";
import type {
  EventResponsibilityType,
  PlannedEventScope,
  PlannedEventType,
} from "../calendar/calendar";

export type RecurringFrequency =
  | "daily"
  | "weekly"
  | "biweekly"
  | "monthly"
  | "yearly";

export type RecurringKind = "expense" | "income";

export interface RecurringRecord {
  id: string;
  user_id?: string;
  account_id: string | null;
  category_id: string | null;
  amount: number;
  amount_minor?: number;
  type: RecurringKind;
  expense_nature?: string | null;
  note?: string | null;
  frequency: RecurringFrequency;
  next_run_date: string;
  is_active?: boolean;
  is_shared?: boolean;
  responsibility_type?: EventResponsibilityType | string;
  event_type?: PlannedEventType | string;
  scope?: PlannedEventScope | string;
  created_at?: string;
}

export interface RecurringPayload {
  id?: string;
  amount: number;
  account_id?: string | null;
  category_id?: string | null;
  type?: RecurringKind;
  expense_nature?: string | null;
  frequency: RecurringFrequency | string;
  next_run_date: string;
  note?: string;
  is_active?: boolean;
  is_shared?: boolean;
  responsibility_type?: EventResponsibilityType;
  event_type?: PlannedEventType;
  scope?: PlannedEventScope;
}

export interface PayRecurringPayload {
  amount?: number;
  account_id?: string;
  date?: string;
  note?: string;
  responsibility_type?: EventResponsibilityType;
  scope?: PlannedEventScope;
}

export const RecurringService = {
  getAll: async (): Promise<RecurringRecord[]> => {
    return apiClient.get("/transactions/recurring");
  },

  create: async (payload: RecurringPayload): Promise<RecurringRecord> => {
    return apiClient.post("/transactions/recurring", payload);
  },

  update: async (
    payload: Partial<RecurringPayload> & { id: string },
  ): Promise<RecurringRecord> => {
    const { id, ...body } = payload;
    return apiClient.put(
      `/transactions/recurring?id=${encodeURIComponent(id)}`,
      body,
    );
  },

  pay: async (
    id: string,
    payload: PayRecurringPayload = {},
  ): Promise<Record<string, unknown>> => {
    return apiClient.post(
      `/transactions/recurring/${encodeURIComponent(id)}/pay`,
      payload,
    );
  },

  delete: async (id: string): Promise<{ success: boolean }> => {
    return apiClient.delete(
      `/transactions/recurring?id=${encodeURIComponent(id)}`,
    );
  },
};
