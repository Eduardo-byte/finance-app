import apiClient from "../core/apiClient";

export type IncomeFrequency = "weekly" | "biweekly" | "monthly" | "yearly";

export type PaydayWeekendAdjustment =
  | "none"
  | "previous_working_day"
  | "next_working_day";

export interface IncomeSourceRecord {
  id: string;
  user_id?: string;
  account_id: string | null;
  account_name?: string | null;
  name: string;
  expected_amount_minor: number;
  expected_amount: number;
  monthly_equivalent_minor: number;
  monthly_equivalent: number;
  frequency: IncomeFrequency;
  payday_day: number;
  weekend_adjustment: PaydayWeekendAdjustment;
  next_expected_date: string;
  is_primary: boolean;
  is_household_visible: boolean;
  is_active: boolean;
  created_at?: string;
}

export interface CreateIncomeSourcePayload {
  name: string;
  account_id?: string | null;
  expected_amount: number;
  frequency?: IncomeFrequency;
  payday_day?: number;
  weekend_adjustment?: PaydayWeekendAdjustment;
  next_expected_date?: string | null;
  is_primary?: boolean;
  is_household_visible?: boolean;
  is_active?: boolean;
}

export interface UpdateIncomeSourcePayload extends Partial<CreateIncomeSourcePayload> {
  id: string;
}

export interface IncomeCyclePreview {
  cycleMode: "payday" | "calendar";
  cycleStartDate: string;
  cycleEndDate: string;
  cycleEndInclusiveDate: string;
  nextPaydayDate: string;
  previousPaydayDate: string;
  daysUntilPayday: number;
  paydayProgress: number;
}

export const IncomeSourcesService = {
  getAll: async (includeHousehold = false): Promise<IncomeSourceRecord[]> => {
    const query = new URLSearchParams({
      includeHousehold: String(includeHousehold),
    });
    return apiClient.get(`/income-sources?${query.toString()}`);
  },

  getCycleWindow: async (
    mode?: "payday" | "calendar",
    date?: string,
  ): Promise<IncomeCyclePreview> => {
    const query = new URLSearchParams();
    if (mode) query.set("mode", mode);
    if (date) query.set("date", date);
    const qs = query.toString();
    return apiClient.get(
      qs ? `/income-sources/cycle?${qs}` : "/income-sources/cycle",
    );
  },

  create: async (
    payload: CreateIncomeSourcePayload,
  ): Promise<IncomeSourceRecord> => {
    return apiClient.post("/income-sources", payload);
  },

  update: async (
    payload: UpdateIncomeSourcePayload,
  ): Promise<IncomeSourceRecord> => {
    const { id, ...body } = payload;
    return apiClient.put(
      `/income-sources?id=${encodeURIComponent(id)}`,
      body,
    );
  },

  delete: async (id: string): Promise<{ success: boolean }> => {
    return apiClient.delete(`/income-sources?id=${encodeURIComponent(id)}`);
  },
};
