import apiClient from "../core/apiClient";
import { DashboardViewMode } from "../dashboard/dashboard";

export type FinancialAlertSeverity = "action_needed" | "notice" | "info";

export type FinancialAlertType =
  | "upcoming_bill"
  | "card_payment_deadline"
  | "promo_expiry"
  | "loan_completion"
  | "low_balance_risk"
  | "negative_balance_risk"
  | "overdraft_risk"
  | "missed_savings"
  | "annual_expense"
  | "emergency_withdrawal_pattern"
  | string;

export interface AlertPreferences {
  user_id: string;
  promo_expiry_notice_days: number[];
  upcoming_bill_notice_days: number;
  low_balance_threshold_minor: number;
  low_balance_threshold: number;
  notify_overdraft_risk: boolean;
  notify_loan_completion: boolean;
  notify_missed_savings: boolean;
  notify_annual_expenses: boolean;
  updated_at: string | null;
}

export interface UpdateAlertPreferencesPayload {
  promo_expiry_notice_days?: number[];
  upcoming_bill_notice_days?: number;
  low_balance_threshold?: number;
  low_balance_threshold_minor?: number;
  notify_overdraft_risk?: boolean;
  notify_loan_completion?: boolean;
  notify_missed_savings?: boolean;
  notify_annual_expenses?: boolean;
}

export interface FinancialAlert {
  id: string;
  user_id: string;
  alert_type: FinancialAlertType;
  dedupe_key: string;
  severity: FinancialAlertSeverity;
  title: string;
  message: string;
  trigger_date: string;
  metadata_json: Record<string, unknown>;
  is_dismissed: boolean;
  created_at: string;
}

export interface AlertsListResponse {
  view: DashboardViewMode;
  evaluatedAt: string;
  preferences: AlertPreferences;
  counts: {
    total: number;
    active: number;
    dismissed: number;
    actionNeeded: number;
    notice: number;
    info: number;
  };
  alerts: FinancialAlert[];
}

export interface GetAlertsParams {
  view?: DashboardViewMode;
  includeDismissed?: boolean;
  refresh?: boolean;
}

export const AlertsService = {
  getAlerts: async (
    params: GetAlertsParams = {},
  ): Promise<AlertsListResponse> => {
    const query = new URLSearchParams();
    if (params.view) {
      query.set("view", params.view);
    }
    if (params.includeDismissed !== undefined) {
      query.set("include_dismissed", String(params.includeDismissed));
    }
    if (params.refresh !== undefined) {
      query.set("refresh", String(params.refresh));
    }
    const queryString = query.toString();
    return apiClient.get(queryString ? `/alerts?${queryString}` : "/alerts");
  },

  dismissAlert: async (id: string): Promise<FinancialAlert> => {
    return apiClient.post(`/alerts/${encodeURIComponent(id)}/dismiss`, {});
  },

  getPreferences: async (): Promise<AlertPreferences> => {
    return apiClient.get("/alerts/preferences");
  },

  updatePreferences: async (
    payload: UpdateAlertPreferencesPayload,
  ): Promise<AlertPreferences> => {
    return apiClient.put("/alerts/preferences", payload);
  },
};
