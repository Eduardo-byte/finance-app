import {
  CreateTemporaryBudgetPayload,
  TemporaryBudgetItemKind,
  TemporaryBudgetItemPayload,
  TemporaryBudgetPlan,
  TemporaryBudgetStatus,
} from "../services/budgets/temporaryBudgets";
import { DraftHolidayItem } from "../components/money-hub/HolidayPlanItemRow";
import { getMonthDateRange } from "./budgetMetrics";

export function buildInitialHolidayPlanForm(
  editingPlan: TemporaryBudgetPlan | null,
  selectedMonth: number,
  selectedYear: number,
): HolidayPlanFormValues {
  if (editingPlan) {
    return {
      name: editingPlan.name,
      cycleStart: editingPlan.cycle_start,
      cycleEnd: editingPlan.cycle_end,
      status: editingPlan.status || "active",
      isShared: Boolean(editingPlan.is_shared),
      savingsText: String(editingPlan.savings_contribution ?? 0),
      bufferText: String(editingPlan.safety_buffer ?? 0),
      incomeOverrideText:
        editingPlan.expected_income_override != null
          ? String(editingPlan.expected_income_override)
          : "",
      fixedOverrideText:
        editingPlan.fixed_commitments_override != null
          ? String(editingPlan.fixed_commitments_override)
          : "",
      items: (editingPlan.items || []).map((item, idx) => ({
        localId: item.id || `existing-${idx}`,
        label: item.label,
        plannedAmount: String(item.planned_amount ?? 0),
        plannedDate: item.planned_date || "",
        itemKind: item.item_kind || "holiday_expense",
        replacesStandardCategory: Boolean(item.replaces_standard_category),
        categoryId: item.category_id ?? null,
      })),
    };
  }

  const range = getMonthDateRange(selectedMonth, selectedYear);
  return {
    name: "",
    cycleStart: range.start,
    cycleEnd: range.end,
    status: "active",
    isShared: true,
    savingsText: "500",
    bufferText: "100",
    incomeOverrideText: "",
    fixedOverrideText: "",
    items: [],
  };
}

export const HOLIDAY_STATUS_OPTIONS: {
  value: TemporaryBudgetStatus;
  label: string;
}[] = [
  { value: "active", label: "Active" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Archived" },
];

export const HOLIDAY_ITEM_PRESETS: {
  label: string;
  itemKind: TemporaryBudgetItemKind;
  replaces: boolean;
}[] = [
  { label: "Groceries (away)", itemKind: "override_expense", replaces: true },
  { label: "Fuel (reduced)", itemKind: "override_expense", replaces: true },
  { label: "Airport Parking", itemKind: "holiday_expense", replaces: false },
  { label: "Travel & Flights", itemKind: "holiday_expense", replaces: false },
  { label: "Accommodation", itemKind: "holiday_expense", replaces: false },
  { label: "Car Rental", itemKind: "holiday_expense", replaces: false },
  { label: "Holiday Spending", itemKind: "holiday_expense", replaces: false },
  { label: "Bills While Away", itemKind: "travel_fixed_bill", replaces: false },
];

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export interface HolidayPlanFormValues {
  name: string;
  cycleStart: string;
  cycleEnd: string;
  status: TemporaryBudgetStatus;
  isShared: boolean;
  savingsText: string;
  bufferText: string;
  incomeOverrideText: string;
  fixedOverrideText: string;
  items: DraftHolidayItem[];
}

function parseOptionalAmount(
  raw: string,
  fieldLabel: string,
): { ok: true; value: number | null } | { ok: false; error: string } {
  if (!raw.trim()) return { ok: true, value: null };
  const parsed = Number(raw.trim().replace(/,/g, ""));
  if (!Number.isFinite(parsed) || parsed < 0) {
    return { ok: false, error: `${fieldLabel} must be £0 or higher.` };
  }
  return { ok: true, value: Number(parsed.toFixed(2)) };
}

export function validateAndBuildHolidayPlanPayload(
  values: HolidayPlanFormValues,
):
  | { ok: true; payload: CreateTemporaryBudgetPayload }
  | { ok: false; error: string } {
  const trimmedName = values.name.trim();
  if (!trimmedName) {
    return { ok: false, error: "Enter a name for this holiday or temporary plan." };
  }

  if (
    !ISO_DATE_RE.test(values.cycleStart.trim()) ||
    !ISO_DATE_RE.test(values.cycleEnd.trim())
  ) {
    return {
      ok: false,
      error: "Use YYYY-MM-DD format for cycle start and end dates.",
    };
  }

  const savings = parseOptionalAmount(values.savingsText, "Savings contribution");
  if (!savings.ok) return savings;

  const buffer = parseOptionalAmount(values.bufferText, "Safety buffer");
  if (!buffer.ok) return buffer;

  const incomeOverride = parseOptionalAmount(
    values.incomeOverrideText,
    "Expected income override",
  );
  if (!incomeOverride.ok) return incomeOverride;

  const fixedOverride = parseOptionalAmount(
    values.fixedOverrideText,
    "Fixed commitments override",
  );
  if (!fixedOverride.ok) return fixedOverride;

  const formattedItems: TemporaryBudgetItemPayload[] = [];
  for (let idx = 0; idx < values.items.length; idx++) {
    const row = values.items[idx];
    const rowLabel = row.label.trim();
    if (!rowLabel) {
      return { ok: false, error: `Enter a label for item ${idx + 1}.` };
    }
    const amount = Number(row.plannedAmount.trim().replace(/,/g, "") || "0");
    if (!Number.isFinite(amount) || amount < 0) {
      return { ok: false, error: `Enter a valid £ amount for "${rowLabel}".` };
    }
    const plannedDate = row.plannedDate.trim();
    if (plannedDate && !ISO_DATE_RE.test(plannedDate)) {
      return {
        ok: false,
        error: `Use YYYY-MM-DD format for "${rowLabel}" date.`,
      };
    }

    formattedItems.push({
      label: rowLabel,
      item_kind: row.itemKind,
      planned_amount: Number(amount.toFixed(2)),
      planned_date: plannedDate || null,
      replaces_standard_category: row.replacesStandardCategory,
      category_id: row.replacesStandardCategory ? row.categoryId : null,
    });
  }

  return {
    ok: true,
    payload: {
      name: trimmedName,
      cycle_start: values.cycleStart.trim(),
      cycle_end: values.cycleEnd.trim(),
      status: values.status,
      is_shared: values.isShared,
      savings_contribution: savings.value ?? 0,
      safety_buffer: buffer.value ?? 0,
      expected_income_override: incomeOverride.value,
      fixed_commitments_override: fixedOverride.value,
      items: formattedItems,
    },
  };
}
