import {
  CreateDebtPayload,
  DebtOwnerScope,
  DebtPaymentKind,
  DebtRecord,
  DebtStatus,
  DebtType,
  PromoWarningWindow,
  RepaymentStructure,
} from "../services/debts/debts";
import { ChipOption } from "../components/ui/ChipOptionGroup";

export const DEBT_TYPE_OPTIONS: ChipOption<DebtType>[] = [
  { value: "credit_card", label: "Credit Card" },
  { value: "personal_loan", label: "Personal Loan" },
  { value: "vehicle_finance", label: "Vehicle Finance" },
  { value: "interest_free_instalment", label: "0% Instalment" },
  { value: "bnpl", label: "BNPL" },
  { value: "family_loan", label: "Family Loan" },
  { value: "overdraft", label: "Overdraft" },
  { value: "other", label: "Other" },
];

export const REPAYMENT_STRUCTURE_OPTIONS: ChipOption<RepaymentStructure>[] = [
  { value: "revolving", label: "Revolving Credit" },
  { value: "fixed_term", label: "Fixed-Term / Instalment" },
];

export const DEBT_OWNER_SCOPE_OPTIONS: ChipOption<DebtOwnerScope>[] = [
  { value: "personal", label: "Personal" },
  { value: "household", label: "Household" },
];

export const DEBT_PAYMENT_KIND_OPTIONS: ChipOption<DebtPaymentKind>[] = [
  { value: "scheduled", label: "Scheduled" },
  { value: "overpayment", label: "Overpayment" },
  { value: "partial", label: "Partial" },
  { value: "settlement", label: "Settlement" },
];

export const PROMO_TERM_PRESETS = ["12", "18", "24", "30"] as const;

const DEBT_TYPE_LABELS: Record<DebtType, string> = {
  credit_card: "Credit Card",
  personal_loan: "Personal Loan",
  vehicle_finance: "Vehicle Finance",
  interest_free_instalment: "0% Instalment",
  bnpl: "Buy Now Pay Later",
  family_loan: "Family Loan",
  overdraft: "Overdraft",
  other: "Other Debt",
};

const DEBT_STATUS_LABELS: Record<DebtStatus, string> = {
  active: "Active",
  paid_off: "Paid Off",
  transferred: "Transferred",
  closed: "Closed",
};

export function getDebtTypeLabel(debtType: DebtType): string {
  return DEBT_TYPE_LABELS[debtType] ?? "Debt";
}

export function getDebtStatusLabel(status: DebtStatus): string {
  return DEBT_STATUS_LABELS[status] ?? status;
}

export function defaultStructureForDebtType(
  debtType: DebtType,
): RepaymentStructure {
  return debtType === "credit_card" || debtType === "overdraft"
    ? "revolving"
    : "fixed_term";
}

export function formatAprPercent(aprPercent?: number | null): string {
  if (aprPercent === null || aprPercent === undefined || !Number.isFinite(aprPercent)) {
    return "0.0%";
  }
  return `${aprPercent.toFixed(1)}% APR`;
}

export function getTodayLocalYmd(now: Date = new Date()): string {
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function isValidYmdDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(Date.UTC(year, month - 1, day));
  return (
    dt.getUTCFullYear() === year &&
    dt.getUTCMonth() === month - 1 &&
    dt.getUTCDate() === day
  );
}

export function parseOptionalMoneyInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/[£,\s]/g, "");
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : Number.NaN;
}

export function getPromoCountdownLabel(
  daysUntilPromoExpiry: number | null,
  isPromoActive: boolean,
): string | null {
  if (!isPromoActive || daysUntilPromoExpiry === null) return null;
  if (daysUntilPromoExpiry <= 0) return "Promo expires today";
  if (daysUntilPromoExpiry === 1) return "1 day left at promo rate";
  return `${daysUntilPromoExpiry} days left at promo rate`;
}

export function getPromoBadgeTone(
  warningWindow: PromoWarningWindow,
  willClearBeforePromoExpiry: boolean | null,
): "danger" | "warning" | "info" {
  if (warningWindow === "7d" || warningWindow === "30d") {
    return willClearBeforePromoExpiry ? "warning" : "danger";
  }
  if (warningWindow === "60d" || warningWindow === "90d") {
    return "warning";
  }
  return willClearBeforePromoExpiry === false ? "warning" : "info";
}

export function groupDebtsByStructure(debts: DebtRecord[]): {
  revolving: DebtRecord[];
  fixedTerm: DebtRecord[];
} {
  const revolving: DebtRecord[] = [];
  const fixedTerm: DebtRecord[] = [];
  for (const debt of debts) {
    if (debt.repayment_structure === "revolving") {
      revolving.push(debt);
    } else {
      fixedTerm.push(debt);
    }
  }
  return { revolving, fixedTerm };
}

export interface DebtFormValues {
  creditor: string;
  debtType: DebtType;
  structure: RepaymentStructure;
  ownerScope: DebtOwnerScope;
  outstandingText: string;
  originalText: string;
  creditLimitText: string;
  aprText: string;
  promoAprText: string;
  promoExpiryDate: string;
  minPaymentText: string;
  agreedPaymentText: string;
  paymentDayText: string;
  completionDate: string;
  linkedAccountId: string;
  notes: string;
}

export function validateAndBuildDebtPayload(
  values: DebtFormValues,
): { payload?: CreateDebtPayload; error?: string } {
  const trimmedCreditor = values.creditor.trim();
  if (!trimmedCreditor) {
    return { error: "Enter a creditor or lender name." };
  }

  const outstanding = parseOptionalMoneyInput(values.outstandingText);
  if (outstanding === null || !Number.isFinite(outstanding) || outstanding < 0) {
    return { error: "Enter a valid outstanding balance in GBP." };
  }

  const original = parseOptionalMoneyInput(values.originalText);
  if (original !== null && (!Number.isFinite(original) || original < 0)) {
    return { error: "Original balance must be a valid positive amount." };
  }

  const creditLimit = parseOptionalMoneyInput(values.creditLimitText);
  if (
    creditLimit !== null &&
    (!Number.isFinite(creditLimit) || creditLimit < 0)
  ) {
    return { error: "Credit limit must be a valid non-negative amount." };
  }

  const apr = parseOptionalMoneyInput(values.aprText);
  if (apr !== null && (!Number.isFinite(apr) || apr < 0 || apr > 200)) {
    return { error: "Enter a valid standard APR percentage (0 to 200)." };
  }

  const promoApr = parseOptionalMoneyInput(values.promoAprText);
  if (
    promoApr !== null &&
    (!Number.isFinite(promoApr) || promoApr < 0 || promoApr > 200)
  ) {
    return { error: "Enter a valid promotional APR percentage." };
  }

  const trimmedPromoExpiry = values.promoExpiryDate.trim();
  if (trimmedPromoExpiry && !isValidYmdDate(trimmedPromoExpiry)) {
    return { error: "Promo expiry date must use YYYY-MM-DD format." };
  }

  const trimmedCompletion = values.completionDate.trim();
  if (trimmedCompletion && !isValidYmdDate(trimmedCompletion)) {
    return { error: "Expected completion date must use YYYY-MM-DD format." };
  }

  const minPayment = parseOptionalMoneyInput(values.minPaymentText);
  const agreedPayment = parseOptionalMoneyInput(values.agreedPaymentText);
  if (
    (minPayment !== null && (!Number.isFinite(minPayment) || minPayment < 0)) ||
    (agreedPayment !== null &&
      (!Number.isFinite(agreedPayment) || agreedPayment < 0))
  ) {
    return { error: "Monthly payments must be valid GBP amounts." };
  }

  const trimmedDay = values.paymentDayText.trim();
  const parsedDay = trimmedDay ? Number(trimmedDay) : null;
  if (
    parsedDay !== null &&
    (!Number.isInteger(parsedDay) || parsedDay < 1 || parsedDay > 31)
  ) {
    return { error: "Payment day must be a whole number from 1 to 31." };
  }

  return {
    payload: {
      creditor: trimmedCreditor,
      debt_type: values.debtType,
      repayment_structure: values.structure,
      owner_scope: values.ownerScope,
      outstanding_balance: Number(outstanding.toFixed(2)),
      original_amount: Number((original ?? outstanding).toFixed(2)),
      credit_limit:
        creditLimit !== null ? Number(creditLimit.toFixed(2)) : null,
      apr_percent: apr ?? 0,
      promo_apr_percent: promoApr,
      promo_expiry_date: trimmedPromoExpiry || null,
      min_monthly_payment: minPayment ?? 0,
      agreed_monthly_payment: agreedPayment ?? minPayment ?? 0,
      payment_day: parsedDay,
      expected_completion_date: trimmedCompletion || null,
      linked_account_id: values.linkedAccountId || null,
      notes: values.notes.trim() || null,
    },
  };
}
