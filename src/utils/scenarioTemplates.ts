import {
  FinancialScenarioType,
  ScenarioParameters,
} from "../services/scenarios/scenarios";

export type ScenarioTemplateId = Exclude<FinancialScenarioType, "composite">;

export type ScenarioFieldKind =
  | "currency"
  | "signed_currency"
  | "percent"
  | "integer"
  | "date"
  | "boolean";

export interface ScenarioFieldDescriptor {
  key: string;
  label: string;
  kind: ScenarioFieldKind;
  placeholder?: string;
  helper?: string;
  defaultValue: string;
}

export interface ScenarioPresetTemplate {
  id: ScenarioTemplateId;
  label: string;
  shortLabel: string;
  description: string;
  defaultName: string;
  fields: ScenarioFieldDescriptor[];
}

export function getDefaultFutureScenarioDate(referenceDate: Date = new Date()): string {
  const nextMonth = new Date(
    Date.UTC(
      referenceDate.getUTCFullYear(),
      referenceDate.getUTCMonth() + 1,
      1,
    ),
  );
  const year = nextMonth.getUTCFullYear();
  const month = String(nextMonth.getUTCMonth() + 1).padStart(2, "0");
  return `${year}-${month}-01`;
}

export function buildScenarioPresetTemplates(
  referenceDate: Date = new Date(),
): ScenarioPresetTemplate[] {
  const defaultDate = getDefaultFutureScenarioDate(referenceDate);

  return [
    {
      id: "purchase",
      label: "Sofa / Big Purchase",
      shortLabel: "Sofa",
      description: "Pay upfront, use savings, or split on retail finance.",
      defaultName: "New Sofa Purchase",
      fields: [
        {
          key: "total_cost_minor",
          label: "Total Price (£)",
          kind: "currency",
          placeholder: "900",
          defaultValue: "900",
        },
        {
          key: "upfront_amount_minor",
          label: "Upfront Deposit (£)",
          kind: "currency",
          placeholder: "900",
          helper: "Leave equal to Total Price for a cash purchase.",
          defaultValue: "900",
        },
        {
          key: "use_savings_minor",
          label: "Fund From Savings (£)",
          kind: "currency",
          placeholder: "0",
          defaultValue: "0",
        },
        {
          key: "term_months",
          label: "Finance Term (months)",
          kind: "integer",
          placeholder: "0",
          helper: "Set to 0 if paying upfront without finance.",
          defaultValue: "0",
        },
        {
          key: "apr_bps",
          label: "Finance APR (%)",
          kind: "percent",
          placeholder: "0",
          defaultValue: "0",
        },
        {
          key: "start_date",
          label: "Purchase Date (YYYY-MM-DD)",
          kind: "date",
          placeholder: defaultDate,
          defaultValue: defaultDate,
        },
      ],
    },
    {
      id: "vehicle",
      label: "Vehicle / Car Change",
      shortLabel: "Vehicle",
      description: "Model deposit, trade-in, finance APR, and monthly running costs.",
      defaultName: "Used Car Upgrade",
      fields: [
        {
          key: "total_cost_minor",
          label: "Vehicle Price (£)",
          kind: "currency",
          placeholder: "12000",
          defaultValue: "12000",
        },
        {
          key: "upfront_deposit_minor",
          label: "Deposit (£)",
          kind: "currency",
          placeholder: "2000",
          defaultValue: "2000",
        },
        {
          key: "trade_in_minor",
          label: "Trade-In Value (£)",
          kind: "currency",
          placeholder: "1000",
          defaultValue: "1000",
        },
        {
          key: "term_months",
          label: "Finance Term (months)",
          kind: "integer",
          placeholder: "36",
          defaultValue: "36",
        },
        {
          key: "apr_bps",
          label: "Finance APR (%)",
          kind: "percent",
          placeholder: "7.9",
          defaultValue: "7.9",
        },
        {
          key: "monthly_running_cost_minor",
          label: "Extra Monthly Running Cost (£/mo)",
          kind: "currency",
          placeholder: "60",
          defaultValue: "60",
        },
        {
          key: "start_date",
          label: "Start Date (YYYY-MM-DD)",
          kind: "date",
          placeholder: defaultDate,
          defaultValue: defaultDate,
        },
      ],
    },
    {
      id: "phone_finance",
      label: "Phone Finance",
      shortLabel: "Phone Finance",
      description: "Handset 0% instalment plan plus any monthly SIM change.",
      defaultName: "New Phone Plan",
      fields: [
        {
          key: "total_cost_minor",
          label: "Handset Price (£)",
          kind: "currency",
          placeholder: "960",
          defaultValue: "960",
        },
        {
          key: "upfront_amount_minor",
          label: "Upfront Payment (£)",
          kind: "currency",
          placeholder: "0",
          defaultValue: "0",
        },
        {
          key: "term_months",
          label: "Term (months)",
          kind: "integer",
          placeholder: "24",
          defaultValue: "24",
        },
        {
          key: "apr_bps",
          label: "APR (%)",
          kind: "percent",
          placeholder: "0",
          defaultValue: "0",
        },
        {
          key: "monthly_plan_delta_minor",
          label: "Monthly Plan Change (±£/mo)",
          kind: "signed_currency",
          placeholder: "10",
          defaultValue: "10",
        },
        {
          key: "start_date",
          label: "Start Date (YYYY-MM-DD)",
          kind: "date",
          placeholder: defaultDate,
          defaultValue: defaultDate,
        },
      ],
    },
    {
      id: "personal_loan",
      label: "Personal Loan",
      shortLabel: "Personal Loan",
      description: "Test fixed-term loan repayments and optional cash proceeds.",
      defaultName: "Personal Loan Test",
      fields: [
        {
          key: "principal_minor",
          label: "Loan Amount (£)",
          kind: "currency",
          placeholder: "5000",
          defaultValue: "5000",
        },
        {
          key: "net_cash_proceeds_minor",
          label: "Cash Deposited (£)",
          kind: "currency",
          placeholder: "5000",
          defaultValue: "5000",
        },
        {
          key: "term_months",
          label: "Term (months)",
          kind: "integer",
          placeholder: "24",
          defaultValue: "24",
        },
        {
          key: "apr_bps",
          label: "Representative APR (%)",
          kind: "percent",
          placeholder: "6.9",
          defaultValue: "6.9",
        },
        {
          key: "start_date",
          label: "Start Date (YYYY-MM-DD)",
          kind: "date",
          placeholder: defaultDate,
          defaultValue: defaultDate,
        },
      ],
    },
    {
      id: "credit_payoff",
      label: "Credit Payoff",
      shortLabel: "Credit Payoff",
      description: "Pay a lump sum or extra monthly amount toward your highest-APR debt.",
      defaultName: "Extra Credit Card Payoff",
      fields: [
        {
          key: "lump_sum_minor",
          label: "One-Off Lump Sum (£)",
          kind: "currency",
          placeholder: "500",
          defaultValue: "500",
        },
        {
          key: "extra_monthly_payment_minor",
          label: "Extra Monthly Payment (£/mo)",
          kind: "currency",
          placeholder: "100",
          defaultValue: "100",
        },
        {
          key: "from_savings",
          label: "Pay Lump Sum From Savings",
          kind: "boolean",
          defaultValue: "true",
        },
        {
          key: "start_date",
          label: "Start Date (YYYY-MM-DD)",
          kind: "date",
          placeholder: defaultDate,
          defaultValue: defaultDate,
        },
      ],
    },
    {
      id: "balance_transfer",
      label: "Balance Transfer",
      shortLabel: "Balance Transfer",
      description: "Move card balance onto a 0% promotional card with fee & payoff plan.",
      defaultName: "0% Balance Transfer Plan",
      fields: [
        {
          key: "transfer_fee_bps",
          label: "Transfer Fee (%)",
          kind: "percent",
          placeholder: "2.9",
          defaultValue: "2.9",
        },
        {
          key: "new_promo_months",
          label: "New 0% Promo Length (months)",
          kind: "integer",
          placeholder: "18",
          defaultValue: "18",
        },
        {
          key: "post_promo_apr_bps",
          label: "Standard APR After Promo (%)",
          kind: "percent",
          placeholder: "24.9",
          defaultValue: "24.9",
        },
        {
          key: "planned_monthly_payment_minor",
          label: "Planned Monthly Payment (£/mo)",
          kind: "currency",
          placeholder: "0",
          helper: "Leave 0 to auto-calculate monthly payment to clear in time.",
          defaultValue: "0",
        },
        {
          key: "start_date",
          label: "Transfer Date (YYYY-MM-DD)",
          kind: "date",
          placeholder: defaultDate,
          defaultValue: defaultDate,
        },
      ],
    },
    {
      id: "asset_sale",
      label: "Asset Sale",
      shortLabel: "Asset Sale",
      description: "Sell an item or vehicle and keep proceeds in cash or savings.",
      defaultName: "Sell Spare Asset",
      fields: [
        {
          key: "sale_proceeds_minor",
          label: "Expected Sale Price (£)",
          kind: "currency",
          placeholder: "1500",
          defaultValue: "1500",
        },
        {
          key: "selling_fees_minor",
          label: "Selling Fees (£)",
          kind: "currency",
          placeholder: "50",
          defaultValue: "50",
        },
        {
          key: "monthly_cost_saved_minor",
          label: "Monthly Costs Saved (£/mo)",
          kind: "currency",
          placeholder: "0",
          defaultValue: "0",
        },
        {
          key: "route_to_savings",
          label: "Send Proceeds Straight to Savings",
          kind: "boolean",
          defaultValue: "false",
        },
        {
          key: "sale_date",
          label: "Expected Sale Date (YYYY-MM-DD)",
          kind: "date",
          placeholder: defaultDate,
          defaultValue: defaultDate,
        },
      ],
    },
    {
      id: "savings_change",
      label: "Savings Change",
      shortLabel: "Savings Change",
      description: "Increase or trim your ongoing monthly savings transfers.",
      defaultName: "Boost Monthly Savings",
      fields: [
        {
          key: "monthly_savings_delta_minor",
          label: "Monthly Savings Change (±£/mo)",
          kind: "signed_currency",
          placeholder: "150",
          helper: "Use a negative number (e.g. -100) to reduce monthly savings.",
          defaultValue: "150",
        },
        {
          key: "start_date",
          label: "Effective Date (YYYY-MM-DD)",
          kind: "date",
          placeholder: defaultDate,
          defaultValue: defaultDate,
        },
      ],
    },
    {
      id: "holiday",
      label: "Holiday Trip",
      shortLabel: "Holiday",
      description: "Plan a one-off holiday without touching normal monthly budgets.",
      defaultName: "Summer Holiday Plan",
      fields: [
        {
          key: "total_cost_minor",
          label: "Total Holiday Cost (£)",
          kind: "currency",
          placeholder: "1800",
          defaultValue: "1800",
        },
        {
          key: "use_savings_minor",
          label: "Fund From Savings (£)",
          kind: "currency",
          placeholder: "800",
          defaultValue: "800",
        },
        {
          key: "temporary_groceries_delta_minor",
          label: "Groceries Change That Month (±£)",
          kind: "signed_currency",
          placeholder: "-80",
          defaultValue: "-80",
        },
        {
          key: "temporary_fuel_delta_minor",
          label: "Fuel / Travel Change That Month (±£)",
          kind: "signed_currency",
          placeholder: "40",
          defaultValue: "40",
        },
        {
          key: "start_date",
          label: "Holiday Date (YYYY-MM-DD)",
          kind: "date",
          placeholder: defaultDate,
          defaultValue: defaultDate,
        },
      ],
    },
    {
      id: "salary_change",
      label: "Salary Increase",
      shortLabel: "Salary Increase",
      description: "Model a net monthly take-home change or one-off bonus.",
      defaultName: "Net Salary Pay Rise",
      fields: [
        {
          key: "monthly_net_delta_minor",
          label: "Monthly Net Take-Home Change (±£/mo)",
          kind: "signed_currency",
          placeholder: "250",
          defaultValue: "250",
        },
        {
          key: "one_off_bonus_minor",
          label: "One-Off Net Bonus (£)",
          kind: "currency",
          placeholder: "0",
          defaultValue: "0",
        },
        {
          key: "effective_date",
          label: "Effective Date (YYYY-MM-DD)",
          kind: "date",
          placeholder: defaultDate,
          defaultValue: defaultDate,
        },
      ],
    },
    {
      id: "income_loss",
      label: "Income Loss",
      shortLabel: "Income Loss",
      description: "Stress-test reduced income or a temporary career break.",
      defaultName: "3-Month Income Drop Stress Test",
      fields: [
        {
          key: "monthly_income_reduction_minor",
          label: "Monthly Drop (£/mo, 0 to use %)",
          kind: "currency",
          placeholder: "0",
          defaultValue: "0",
        },
        {
          key: "reduction_percent_bps",
          label: "Income Drop (%)",
          kind: "percent",
          placeholder: "50",
          defaultValue: "50",
        },
        {
          key: "duration_months",
          label: "Duration (months)",
          kind: "integer",
          placeholder: "3",
          defaultValue: "3",
        },
        {
          key: "start_date",
          label: "Start Date (YYYY-MM-DD)",
          kind: "date",
          placeholder: defaultDate,
          defaultValue: defaultDate,
        },
      ],
    },
    {
      id: "unexpected_repair",
      label: "Unexpected Repair",
      shortLabel: "Unexpected Repair",
      description: "Model an urgent car or home bill from cash, savings, or instalments.",
      defaultName: "Emergency Boiler / Car Repair",
      fields: [
        {
          key: "repair_cost_minor",
          label: "Repair Estimate (£)",
          kind: "currency",
          placeholder: "750",
          defaultValue: "750",
        },
        {
          key: "use_savings_minor",
          label: "Cover From Savings (£)",
          kind: "currency",
          placeholder: "300",
          defaultValue: "300",
        },
        {
          key: "term_months",
          label: "Payment Plan Term (months, 0 = upfront)",
          kind: "integer",
          placeholder: "0",
          defaultValue: "0",
        },
        {
          key: "apr_bps",
          label: "Payment Plan APR (%)",
          kind: "percent",
          placeholder: "0",
          defaultValue: "0",
        },
        {
          key: "event_date",
          label: "Expected Date (YYYY-MM-DD)",
          kind: "date",
          placeholder: defaultDate,
          defaultValue: defaultDate,
        },
      ],
    },
    {
      id: "debt_consolidation",
      label: "Debt Consolidation",
      shortLabel: "Debt Consolidation",
      description: "Combine active debts into a single fixed-term loan.",
      defaultName: "Consolidate Active Debts",
      fields: [
        {
          key: "consolidation_fee_minor",
          label: "Arrangement Fee (£)",
          kind: "currency",
          placeholder: "0",
          defaultValue: "0",
        },
        {
          key: "new_apr_bps",
          label: "New Loan APR (%)",
          kind: "percent",
          placeholder: "7.5",
          defaultValue: "7.5",
        },
        {
          key: "term_months",
          label: "Loan Term (months)",
          kind: "integer",
          placeholder: "36",
          defaultValue: "36",
        },
        {
          key: "start_date",
          label: "Start Date (YYYY-MM-DD)",
          kind: "date",
          placeholder: defaultDate,
          defaultValue: defaultDate,
        },
      ],
    },
  ];
}

export const SCENARIO_PRESET_TEMPLATES = buildScenarioPresetTemplates();

export function getScenarioTemplateById(
  scenarioType: FinancialScenarioType,
): ScenarioPresetTemplate {
  const templates = buildScenarioPresetTemplates();
  const match = templates.find((item) => item.id === scenarioType);
  return match || templates[0];
}

export function getScenarioTypeLabel(type: FinancialScenarioType): string {
  if (type === "composite") return "Combined Scenario";
  return getScenarioTemplateById(type).label;
}

export function createInitialFormValuesForTemplate(
  template: ScenarioPresetTemplate,
): Record<string, string> {
  const values: Record<string, string> = {};
  for (const field of template.fields) {
    values[field.key] = field.defaultValue;
  }
  return values;
}

export function parseScenarioParametersToForm(
  scenarioType: FinancialScenarioType,
  params: ScenarioParameters | null | undefined,
): Record<string, string> {
  const template = getScenarioTemplateById(scenarioType);
  const values = createInitialFormValuesForTemplate(template);
  if (!params) return values;

  for (const field of template.fields) {
    const raw = params[field.key];
    if (raw === undefined || raw === null) continue;

    if (field.kind === "currency" || field.kind === "signed_currency") {
      const num = Number(raw);
      if (Number.isFinite(num)) {
        const major = Number((num / 100).toFixed(2));
        values[field.key] = String(major);
      }
    } else if (field.kind === "percent") {
      const num = Number(raw);
      if (Number.isFinite(num)) {
        const pct = Number((num / 100).toFixed(2));
        values[field.key] = String(pct);
      }
    } else if (field.kind === "integer") {
      const num = Number(raw);
      if (Number.isFinite(num)) {
        values[field.key] = String(Math.round(num));
      }
    } else if (field.kind === "boolean") {
      values[field.key] = raw === true || raw === "true" ? "true" : "false";
    } else if (field.kind === "date" && typeof raw === "string") {
      values[field.key] = raw.trim();
    }
  }

  return values;
}

export function validateScenarioForm(
  name: string,
  template: ScenarioPresetTemplate,
  formValues: Record<string, string>,
): string | null {
  if (!name.trim()) {
    return "Enter a scenario name before running or saving.";
  }

  for (const field of template.fields) {
    const raw = (formValues[field.key] ?? "").trim();

    if (field.kind === "date") {
      if (raw && !/^\d{4}-\d{2}-\d{2}$/.test(raw)) {
        return `Enter ${field.label} as YYYY-MM-DD (for example 2027-02-01).`;
      }
      continue;
    }

    if (field.kind === "boolean") continue;
    if (!raw) continue;

    const parsed = Number(raw.replace(/,/g, ""));
    if (!Number.isFinite(parsed)) {
      return `Enter a valid number for ${field.label}.`;
    }
    if (
      (field.kind === "currency" ||
        field.kind === "percent" ||
        field.kind === "integer") &&
      parsed < 0
    ) {
      return `${field.label} cannot be negative.`;
    }
  }

  return null;
}

export function buildScenarioParametersFromForm(
  name: string,
  template: ScenarioPresetTemplate,
  formValues: Record<string, string>,
): ScenarioParameters {
  const parameters: ScenarioParameters = {
    label: name.trim() || template.defaultName,
  };

  for (const field of template.fields) {
    const raw = (formValues[field.key] ?? "").trim();

    if (field.kind === "boolean") {
      parameters[field.key] = raw === "true";
      continue;
    }

    if (field.kind === "date") {
      if (raw) {
        parameters[field.key] = raw;
      }
      continue;
    }

    if (!raw) continue;
    const parsed = Number(raw.replace(/,/g, ""));
    if (!Number.isFinite(parsed)) continue;

    if (field.kind === "currency") {
      parameters[field.key] = Math.max(0, Math.round(parsed * 100));
    } else if (field.kind === "signed_currency") {
      parameters[field.key] = Math.round(parsed * 100);
    } else if (field.kind === "percent") {
      parameters[field.key] = Math.max(0, Math.round(parsed * 100));
    } else if (field.kind === "integer") {
      parameters[field.key] = Math.max(0, Math.round(parsed));
    }
  }

  return parameters;
}
