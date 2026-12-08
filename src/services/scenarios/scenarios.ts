import apiClient from "../core/apiClient";
import {
  ForecastAssumptionMode,
  ForecastHorizonMonths,
  ForecastResult,
  ForecastViewMode,
} from "../forecast/forecast";

export type FinancialScenarioType =
  | "purchase"
  | "vehicle"
  | "phone_finance"
  | "personal_loan"
  | "credit_payoff"
  | "balance_transfer"
  | "asset_sale"
  | "savings_change"
  | "holiday"
  | "salary_change"
  | "income_loss"
  | "unexpected_repair"
  | "debt_consolidation"
  | "composite";

export type ScenarioOwnerScope = "personal" | "household";

export interface ScenarioParameters extends Record<string, unknown> {
  start_date?: string;
  effective_date?: string;
  event_date?: string;
  sale_date?: string;
  label?: string;
  creditor?: string;
  total_cost_minor?: number;
  upfront_amount_minor?: number;
  upfront_deposit_minor?: number;
  use_savings_minor?: number;
  from_savings?: boolean;
  trade_in_minor?: number;
  financed_amount_minor?: number;
  principal_minor?: number;
  net_cash_proceeds_minor?: number;
  term_months?: number;
  apr_bps?: number;
  monthly_payment_minor?: number;
  payment_day?: number;
  monthly_running_cost_minor?: number;
  monthly_plan_delta_minor?: number;
  monthly_cost_saved_minor?: number;
  monthly_savings_delta_minor?: number;
  new_monthly_savings_minor?: number;
  monthly_net_delta_minor?: number;
  one_off_bonus_minor?: number;
  monthly_income_reduction_minor?: number;
  reduction_percent_bps?: number;
  duration_months?: number;
  debt_id?: string;
  debt_ids?: string[];
  lump_sum_minor?: number;
  extra_monthly_payment_minor?: number;
  transfer_fee_bps?: number;
  new_promo_months?: number;
  new_promo_apr_bps?: number;
  post_promo_apr_bps?: number;
  planned_monthly_payment_minor?: number;
  consolidation_fee_minor?: number;
  new_apr_bps?: number;
  sale_proceeds_minor?: number;
  selling_fees_minor?: number;
  route_to_savings?: boolean;
  apply_to_debt_id?: string;
  temporary_groceries_delta_minor?: number;
  temporary_fuel_delta_minor?: number;
  repair_cost_minor?: number;
}

export interface FinancialScenarioRecord {
  id: string;
  user_id: string;
  name: string;
  scenario_type: FinancialScenarioType;
  assumptions_mode: ForecastAssumptionMode;
  parameters_json: ScenarioParameters;
  owner_scope: ScenarioOwnerScope;
  converted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface ConvertiblePlannedEventAction {
  kind: "planned_event";
  title: string;
  event_type:
    | "income"
    | "bill"
    | "holiday"
    | "one_off"
    | "planned_shopping"
    | "savings_contribution";
  direction: "inflow" | "outflow";
  amount_minor: number;
  due_date: string;
  note: string | null;
}

export interface ConvertibleDebtAction {
  kind: "debt";
  creditor: string;
  debt_type:
    | "personal_loan"
    | "vehicle_finance"
    | "interest_free_instalment"
    | "credit_card"
    | "other";
  repayment_structure: "fixed_term" | "revolving";
  original_amount_minor: number;
  outstanding_balance_minor: number;
  apr_bps: number;
  promo_apr_bps: number | null;
  promo_expiry_date: string | null;
  min_monthly_payment_minor: number;
  agreed_monthly_payment_minor: number;
  payment_day: number;
  expected_completion_date: string | null;
  notes: string | null;
}

export type ConvertibleScenarioAction =
  | ConvertiblePlannedEventAction
  | ConvertibleDebtAction;

export interface ScenarioMonthlyDelta {
  month: string;
  baselineClosingSpendableMinor: number;
  baselineClosingSpendable: number;
  scenarioClosingSpendableMinor: number;
  scenarioClosingSpendable: number;
  spendableDeltaMinor: number;
  spendableDelta: number;
  savingsDeltaMinor: number;
  savingsDelta: number;
  debtDeltaMinor: number;
  debtDelta: number;
  netPositionDeltaMinor: number;
  netPositionDelta: number;
  disposableDeltaMinor: number;
  disposableDelta: number;
}

export interface ScenarioSimulationResult {
  mutatedRealData: false;
  scenarioId: string | null;
  scenarioName: string;
  scenarioType: FinancialScenarioType;
  viewMode: ForecastViewMode;
  mode: ForecastAssumptionMode;
  monthsCount: number;
  startDate: string;
  endDate: string;
  baseline: ForecastResult;
  scenario: ForecastResult;
  comparison: {
    endingSpendableDeltaMinor: number;
    endingSpendableDelta: number;
    endingSavingsDeltaMinor: number;
    endingSavingsDelta: number;
    endingDebtDeltaMinor: number;
    endingDebtDelta: number;
    endingNetFinancialPositionDeltaMinor: number;
    endingNetFinancialPositionDelta: number;
    totalInterestDeltaMinor: number;
    totalInterestDelta: number;
    firstMonthDisposableDeltaMinor: number;
    firstMonthDisposableDelta: number;
    averageMonthlyDisposableDeltaMinor: number;
    averageMonthlyDisposableDelta: number;
    lowestBalanceBaselineMinor: number;
    lowestBalanceBaseline: number;
    lowestBalanceScenarioMinor: number;
    lowestBalanceScenario: number;
    lowestBalanceDeltaMinor: number;
    lowestBalanceDelta: number;
    baselineShortageMonthsCount: number;
    scenarioShortageMonthsCount: number;
    introducesNewCashShortage: boolean;
    resolvesCashShortage: boolean;
    firstNewShortageDate: string | null;
    monthlyDeltas: ScenarioMonthlyDelta[];
  };
  unconfirmedAssumptions: string[];
  convertibleActionsPreview: ConvertibleScenarioAction[];
}

export interface CreateScenarioPayload {
  name: string;
  scenario_type: FinancialScenarioType;
  assumptions_mode?: ForecastAssumptionMode;
  parameters?: ScenarioParameters;
  owner_scope?: ScenarioOwnerScope;
}

export interface UpdateScenarioPayload {
  name?: string;
  scenario_type?: FinancialScenarioType;
  assumptions_mode?: ForecastAssumptionMode;
  parameters?: ScenarioParameters;
  owner_scope?: ScenarioOwnerScope;
}

export interface SimulateScenarioPayload {
  scenario_id?: string;
  name?: string;
  scenario_type?: FinancialScenarioType;
  parameters?: ScenarioParameters;
  view?: ForecastViewMode;
  mode?: ForecastAssumptionMode;
  months?: ForecastHorizonMonths | number;
  start_date?: string;
}

export interface ConvertScenarioPayload {
  confirm: boolean;
  start_date?: string;
  months?: ForecastHorizonMonths | number;
  account_id?: string | null;
}

export interface ConvertScenarioResult {
  scenario: FinancialScenarioRecord;
  createdPlannedEvents: {
    id: string;
    title: string;
    due_date: string;
    amount_minor: number;
  }[];
  createdDebts: {
    id: string;
    creditor: string;
    outstanding_balance_minor: number;
  }[];
  convertedAt: string;
}

export const ScenariosService = {
  getAll: async (
    view: ForecastViewMode = "personal",
  ): Promise<FinancialScenarioRecord[]> => {
    const params = new URLSearchParams();
    params.set("view", view);
    return apiClient.get(`/scenarios?${params.toString()}`);
  },

  getById: async (id: string): Promise<FinancialScenarioRecord> => {
    return apiClient.get(`/scenarios/${id}`);
  },

  create: async (
    payload: CreateScenarioPayload,
  ): Promise<FinancialScenarioRecord> => {
    return apiClient.post("/scenarios", payload);
  },

  update: async (
    id: string,
    payload: UpdateScenarioPayload,
  ): Promise<FinancialScenarioRecord> => {
    return apiClient.put(`/scenarios/${id}`, payload);
  },

  delete: async (id: string): Promise<{ success: boolean }> => {
    return apiClient.delete(`/scenarios/${id}`);
  },

  simulate: async (
    payload: SimulateScenarioPayload,
  ): Promise<ScenarioSimulationResult> => {
    return apiClient.post("/scenarios/simulate", payload);
  },

  convert: async (
    id: string,
    payload: ConvertScenarioPayload,
  ): Promise<ConvertScenarioResult> => {
    return apiClient.post(`/scenarios/${id}/convert`, payload);
  },
};
