import type {
  CalendarEventRecord,
  CalendarProjectionDay,
  CreatePlannedEventPayload,
  EventResponsibilityType,
  PlannedEventDirection,
  PlannedEventScope,
  PlannedEventStatus,
  PlannedEventType,
} from "../services/calendar/calendar";
import type {
  CreateIncomeSourcePayload,
  IncomeFrequency,
  PaydayWeekendAdjustment,
} from "../services/income/incomeSources";
import type {
  RecurringFrequency,
  RecurringPayload,
} from "../services/transactions/recurring";

export interface EventTypeMeta {
  value: PlannedEventType;
  label: string;
  shortLabel: string;
  defaultDirection: PlannedEventDirection;
}

export const PLANNED_EVENT_TYPES: EventTypeMeta[] = [
  { value: "bill", label: "Bill", shortLabel: "Bill", defaultDirection: "outflow" },
  { value: "direct_debit", label: "Direct Debit", shortLabel: "Direct Debit", defaultDirection: "outflow" },
  { value: "standing_order", label: "Standing Order", shortLabel: "Standing Order", defaultDirection: "outflow" },
  { value: "income", label: "Income / Salary", shortLabel: "Income", defaultDirection: "inflow" },
  { value: "credit_card_payment", label: "Card Payment", shortLabel: "Card", defaultDirection: "outflow" },
  { value: "loan_repayment", label: "Loan Repayment", shortLabel: "Loan", defaultDirection: "outflow" },
  { value: "planned_shopping", label: "Planned Shopping", shortLabel: "Shopping", defaultDirection: "outflow" },
  { value: "fuel", label: "Fuel & Travel", shortLabel: "Fuel", defaultDirection: "outflow" },
  { value: "holiday", label: "Holiday Expense", shortLabel: "Holiday", defaultDirection: "outflow" },
  { value: "one_off", label: "One-Off Expense", shortLabel: "One-Off", defaultDirection: "outflow" },
  { value: "savings_contribution", label: "Savings Transfer", shortLabel: "Savings", defaultDirection: "transfer" },
  { value: "promo_expiry", label: "0% Promo Expiry", shortLabel: "Promo End", defaultDirection: "milestone" },
  { value: "loan_completion", label: "Loan Completion", shortLabel: "Loan End", defaultDirection: "milestone" },
];

export const EVENT_TYPE_BY_VALUE: Record<PlannedEventType, EventTypeMeta> =
  PLANNED_EVENT_TYPES.reduce(
    (acc, item) => {
      acc[item.value] = item;
      return acc;
    },
    {} as Record<PlannedEventType, EventTypeMeta>,
  );

export const EVENT_STATUS_LABELS: Record<PlannedEventStatus, string> = {
  planned: "Planned",
  due: "Due Today",
  paid: "Paid",
  overdue: "Overdue",
  cancelled: "Cancelled",
  skipped: "Skipped",
};

export const UK_WEEKDAY_HEADERS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

/**
 * Formats an exact calendar date without ever calling Date.toISOString(),
 * avoiding the UK BST (UTC+1) midnight off-by-one shift bug.
 */
export function formatLocalIsoDate(
  year: number,
  month1: number,
  day: number,
): string {
  return `${year}-${pad2(month1)}-${pad2(day)}`;
}

export function getTodayLocalIso(now: Date = new Date()): string {
  return formatLocalIsoDate(
    now.getFullYear(),
    now.getMonth() + 1,
    now.getDate(),
  );
}

export function isValidIsoDate(input: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;
  const probe = new Date(Date.UTC(year, month - 1, day));
  return (
    probe.getUTCFullYear() === year &&
    probe.getUTCMonth() === month - 1 &&
    probe.getUTCDate() === day
  );
}

export function addDaysToIso(isoDate: string, deltaDays: number): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + deltaDays));
  return formatLocalIsoDate(
    utc.getUTCFullYear(),
    utc.getUTCMonth() + 1,
    utc.getUTCDate(),
  );
}

export function getMonthRange(
  year: number,
  month1: number,
): { from: string; to: string; daysInMonth: number } {
  const daysInMonth = new Date(Date.UTC(year, month1, 0)).getUTCDate();
  return {
    from: formatLocalIsoDate(year, month1, 1),
    to: formatLocalIsoDate(year, month1, daysInMonth),
    daysInMonth,
  };
}

export function stepCalendarMonth(
  year: number,
  month1: number,
  delta: number,
): { year: number; month: number } {
  const probe = new Date(Date.UTC(year, month1 - 1 + delta, 1));
  return {
    year: probe.getUTCFullYear(),
    month: probe.getUTCMonth() + 1,
  };
}

/**
 * Returns the Monday-through-Sunday week range containing anchorIso.
 */
export function getUkWeekRange(anchorIso: string): { from: string; to: string } {
  const [year, month, day] = anchorIso.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  const jsWeekday = utc.getUTCDay(); // 0 = Sun, 1 = Mon .. 6 = Sat
  const mondayOffset = jsWeekday === 0 ? -6 : 1 - jsWeekday;
  const from = addDaysToIso(anchorIso, mondayOffset);
  const to = addDaysToIso(from, 6);
  return { from, to };
}

export interface MonthGridCell {
  isoDate: string | null;
  dayNumber: number | null;
}

/**
 * Builds a Monday-first UK calendar matrix padded to full 7-day rows.
 */
export function buildUkMonthGrid(year: number, month1: number): MonthGridCell[] {
  const firstDayUtc = new Date(Date.UTC(year, month1 - 1, 1));
  const jsWeekday = firstDayUtc.getUTCDay();
  const leadingBlanks = jsWeekday === 0 ? 6 : jsWeekday - 1;
  const { daysInMonth } = getMonthRange(year, month1);

  const cells: MonthGridCell[] = [];
  for (let i = 0; i < leadingBlanks; i += 1) {
    cells.push({ isoDate: null, dayNumber: null });
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({
      isoDate: formatLocalIsoDate(year, month1, day),
      dayNumber: day,
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ isoDate: null, dayNumber: null });
  }
  return cells;
}

export type DayProjectionTone = "negative" | "low_buffer" | "healthy";

export function getDayProjectionTone(
  day?: Pick<CalendarProjectionDay, "isNegative" | "belowBuffer"> | null,
): DayProjectionTone {
  if (!day) return "healthy";
  if (day.isNegative) return "negative";
  if (day.belowBuffer) return "low_buffer";
  return "healthy";
}

export function getEventTypeMeta(type?: string | null): EventTypeMeta {
  if (type && type in EVENT_TYPE_BY_VALUE) {
    return EVENT_TYPE_BY_VALUE[type as PlannedEventType];
  }
  return EVENT_TYPE_BY_VALUE.one_off;
}

export function isEventActionableForPayment(
  event: Pick<CalendarEventRecord, "status" | "direction" | "reconciled_transaction_id">,
): boolean {
  if (event.direction === "milestone") return false;
  if (event.reconciled_transaction_id) return false;
  return (
    event.status === "planned" ||
    event.status === "due" ||
    event.status === "overdue"
  );
}

export function normalizeRecurringMonthlyAmount(
  amount: number,
  frequency: string,
): number {
  const safe = Number.isFinite(amount) && amount > 0 ? amount : 0;
  switch (frequency.toLowerCase()) {
    case "daily":
      return Number(((safe * 365) / 12).toFixed(2));
    case "weekly":
      return Number(((safe * 52) / 12).toFixed(2));
    case "biweekly":
      return Number(((safe * 26) / 12).toFixed(2));
    case "yearly":
      return Number((safe / 12).toFixed(2));
    case "monthly":
    default:
      return Number(safe.toFixed(2));
  }
}

export interface PlannedEventFormInput {
  title: string;
  event_type: PlannedEventType;
  direction: PlannedEventDirection;
  amount: string;
  due_date: string;
  status: PlannedEventStatus;
  account_id: string;
  category_id: string;
  responsibility_type: EventResponsibilityType;
  scope: PlannedEventScope;
  note: string;
}

export function validateAndBuildPlannedEventPayload(
  form: PlannedEventFormInput,
): { payload?: CreatePlannedEventPayload; error?: string } {
  const title = form.title.trim();
  if (!title) {
    return { error: "Please enter a name for this planned event." };
  }
  const dueDate = form.due_date.trim();
  if (!isValidIsoDate(dueDate)) {
    return { error: "Please enter a valid due date in YYYY-MM-DD format." };
  }
  const parsedAmount = Number(form.amount.replace(/,/g, "").trim());
  if (form.direction !== "milestone") {
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      return { error: "Please enter a valid amount greater than £0.00." };
    }
  } else if (
    form.amount.trim() !== "" &&
    (!Number.isFinite(parsedAmount) || parsedAmount < 0)
  ) {
    return { error: "Amount must be £0.00 or higher." };
  }

  return {
    payload: {
      title,
      event_type: form.event_type,
      direction: form.direction,
      amount:
        form.direction === "milestone" && form.amount.trim() === ""
          ? 0
          : Number(parsedAmount.toFixed(2)),
      due_date: dueDate,
      status: form.status,
      account_id: form.account_id || null,
      category_id: form.category_id || null,
      responsibility_type: form.responsibility_type,
      scope: form.scope,
      note: form.note.trim() || null,
    },
  };
}

export interface RecurringBillFormInput {
  note: string;
  amount: string;
  frequency: RecurringFrequency;
  next_run_date: string;
  account_id: string;
  category_id: string;
  is_shared: boolean;
  responsibility_type: EventResponsibilityType;
  scope: PlannedEventScope;
}

export function validateAndBuildRecurringBillPayload(
  form: RecurringBillFormInput,
): { payload?: RecurringPayload; error?: string } {
  const note = form.note.trim();
  if (!note) {
    return { error: "Please enter a name for this recurring bill." };
  }
  if (!form.account_id) {
    return { error: "Please select a linked bank account." };
  }
  const parsedAmount = Number(form.amount.replace(/,/g, "").trim());
  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    return { error: "Please enter a valid bill amount greater than £0.00." };
  }
  const nextRunDate = form.next_run_date.trim();
  if (!isValidIsoDate(nextRunDate)) {
    return { error: "Please enter a valid next due date in YYYY-MM-DD format." };
  }

  return {
    payload: {
      note,
      amount: Number(parsedAmount.toFixed(2)),
      account_id: form.account_id,
      category_id: form.category_id || null,
      type: "expense",
      expense_nature: "bill",
      frequency: form.frequency,
      next_run_date: nextRunDate,
      is_active: true,
      is_shared: form.is_shared,
      responsibility_type: form.responsibility_type,
      scope: form.scope,
    },
  };
}

export interface IncomeSourceFormInput {
  name: string;
  expected_amount: string;
  frequency: IncomeFrequency;
  payday_day: string;
  weekend_adjustment: PaydayWeekendAdjustment;
  next_expected_date: string;
  account_id: string;
  is_primary: boolean;
  is_household_visible: boolean;
  is_active: boolean;
}

export function validateAndBuildIncomeSourcePayload(
  form: IncomeSourceFormInput,
): { payload?: CreateIncomeSourcePayload; error?: string } {
  const name = form.name.trim();
  if (!name) {
    return { error: "Please enter a name for this income source." };
  }
  const parsedAmount = Number(form.expected_amount.replace(/,/g, "").trim());
  if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
    return { error: "Please enter an expected amount greater than £0.00." };
  }
  const paydayDay = Number(form.payday_day.trim());
  if (!Number.isInteger(paydayDay) || paydayDay < 1 || paydayDay > 31) {
    return { error: "Payday day must be a whole number from 1 to 31." };
  }
  const nextDate = form.next_expected_date.trim();
  if (nextDate && !isValidIsoDate(nextDate)) {
    return { error: "Next expected date must be in YYYY-MM-DD format." };
  }

  return {
    payload: {
      name,
      expected_amount: Number(parsedAmount.toFixed(2)),
      frequency: form.frequency,
      payday_day: paydayDay,
      weekend_adjustment: form.weekend_adjustment,
      next_expected_date: nextDate || null,
      account_id: form.account_id || null,
      is_primary: form.is_primary,
      is_household_visible: form.is_household_visible,
      is_active: form.is_active,
    },
  };
}
