import {
  AllocationMode,
  ResponsibilityType,
  TransactionPayload,
  TransactionRecord,
  TransactionScope,
  TransactionStatus,
  TransactionType,
} from "../services/transactions/transactions";
import { ChipOption } from "../components/ui/ChipOptionGroup";
import { parseDateToUtc } from "./formatters";

export type LedgerFilterOption =
  | "All"
  | "Expenses"
  | "Income"
  | "Transfers"
  | "Refunds"
  | "Pending"
  | "Shared"
  | "Household"
  | "Private";

export type PayerRole = "me" | "partner" | "joint";

export const LEDGER_FILTER_OPTIONS: readonly LedgerFilterOption[] = [
  "All",
  "Expenses",
  "Income",
  "Transfers",
  "Refunds",
  "Pending",
  "Shared",
  "Household",
  "Private",
] as const;

export const TRANSACTION_TYPE_OPTIONS: ChipOption<TransactionType>[] = [
  { value: "expense", label: "Expense" },
  { value: "income", label: "Income" },
  { value: "transfer", label: "Transfer" },
  { value: "refund", label: "Refund" },
];

export const TRANSACTION_SCOPE_OPTIONS: ChipOption<TransactionScope>[] = [
  { value: "shared", label: "Shared" },
  { value: "household", label: "Household" },
  { value: "private", label: "Private" },
];

export const TRANSACTION_STATUS_OPTIONS: ChipOption<TransactionStatus>[] = [
  { value: "posted", label: "Posted" },
  { value: "pending", label: "Pending" },
];

export const RESPONSIBILITY_OPTIONS: ChipOption<ResponsibilityType>[] = [
  { value: "personal", label: "Personal" },
  { value: "agreed_responsibility", label: "Agreed Responsibility" },
  { value: "reimbursable_split", label: "Reimbursable Split" },
];

export const ALLOCATION_MODE_OPTIONS: ChipOption<AllocationMode>[] = [
  { value: "mine", label: "100% Mine" },
  { value: "equal_split", label: "50 / 50" },
  { value: "partner", label: "100% Partner" },
  { value: "custom", label: "Custom £" },
];

export function formatLocalYmd(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function parseYmdToLocalDate(dateInput?: string | null): Date {
  if (!dateInput) return new Date();
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateInput.trim());
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    return new Date(year, month - 1, day, 12, 0, 0);
  }
  const fallback = new Date(dateInput);
  return Number.isNaN(fallback.getTime()) ? new Date() : fallback;
}

export function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatMonthHeading(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}

export function resolveTransactionScope(
  transaction: Pick<TransactionRecord, "scope" | "is_hidden">,
): TransactionScope {
  if (transaction.is_hidden === true || transaction.scope === "private") {
    return "private";
  }
  if (transaction.scope === "household") {
    return "household";
  }
  return "shared";
}

export function resolveTransactionStatus(
  transaction: Pick<TransactionRecord, "status">,
): TransactionStatus {
  return transaction.status === "pending" ? "pending" : "posted";
}

export function getResponsibilityBadgeLabel(
  responsibility?: ResponsibilityType | string | null,
): string | null {
  if (responsibility === "agreed_responsibility") {
    return "Agreed";
  }
  if (responsibility === "reimbursable_split") {
    return "Split";
  }
  return null;
}

export function getResponsibilityHelperText(
  responsibility: ResponsibilityType,
  partnerName?: string | null,
): string {
  const partner = partnerName || "your partner";
  if (responsibility === "agreed_responsibility") {
    return `You are covering this for the household. It adds £0 owed between you and ${partner}.`;
  }
  if (responsibility === "reimbursable_split") {
    return `Updates the Couple Ledger balance between you and ${partner} based on who paid and each share.`;
  }
  return "Standard personal item with no partner reimbursement tracked.";
}

export interface MonthlyLedgerSummary {
  income: number;
  expenses: number;
  netBalance: number;
  transferCount: number;
  refundTotal: number;
}

/**
 * Rule F5: Internal transfers never count as income or spending.
 * Refunds net cleanly against spending (never negative spending).
 */
export function calculateMonthlySummary(
  transactions: TransactionRecord[],
): MonthlyLedgerSummary {
  let incomeMinor = 0;
  let grossExpenseMinor = 0;
  let refundMinor = 0;
  let transferCount = 0;

  for (const transaction of transactions) {
    const amountMinor = Math.round(Math.abs(Number(transaction.amount) || 0) * 100);
    if (transaction.type === "income") {
      incomeMinor += amountMinor;
    } else if (transaction.type === "expense") {
      grossExpenseMinor += amountMinor;
    } else if (transaction.type === "refund") {
      refundMinor += amountMinor;
    } else if (transaction.type === "transfer") {
      transferCount += 1;
    }
  }

  const netExpenseMinor = Math.max(0, grossExpenseMinor - refundMinor);
  const netBalanceMinor = incomeMinor - netExpenseMinor;

  return {
    income: incomeMinor / 100,
    expenses: netExpenseMinor / 100,
    netBalance: netBalanceMinor / 100,
    transferCount,
    refundTotal: refundMinor / 100,
  };
}

export function filterTransactions(
  transactions: TransactionRecord[],
  searchQuery: string,
  activeFilter: LedgerFilterOption,
): TransactionRecord[] {
  const trimmedQuery = searchQuery.trim().toLowerCase();

  return transactions.filter((transaction) => {
    if (trimmedQuery.length > 0) {
      const searchable = [
        transaction.note,
        transaction.categories?.name,
        transaction.accounts?.name,
        transaction.transfer_to_account?.name,
        transaction.expense_nature,
        transaction.type,
        getResponsibilityBadgeLabel(transaction.responsibility_type),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();

      if (!searchable.includes(trimmedQuery)) {
        return false;
      }
    }

    const scope = resolveTransactionScope(transaction);
    const status = resolveTransactionStatus(transaction);

    switch (activeFilter) {
      case "All":
        return true;
      case "Expenses":
        return transaction.type === "expense";
      case "Income":
        return transaction.type === "income";
      case "Transfers":
        return transaction.type === "transfer";
      case "Refunds":
        return transaction.type === "refund";
      case "Pending":
        return status === "pending";
      case "Shared":
        return scope === "shared";
      case "Household":
        return scope === "household";
      case "Private":
        return scope === "private";
      default:
        return true;
    }
  });
}

export interface TransactionDateGroup {
  dateKey: string;
  label: string;
  items: TransactionRecord[];
}

export function groupTransactionsByDate(
  transactions: TransactionRecord[],
  referenceDate: Date = new Date(),
): TransactionDateGroup[] {
  const todayKey = formatLocalYmd(referenceDate);
  const yesterdayDate = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate() - 1,
  );
  const yesterdayKey = formatLocalYmd(yesterdayDate);

  const grouped = new Map<string, TransactionDateGroup>();

  for (const transaction of transactions) {
    const parsedUtc = parseDateToUtc(transaction.date);
    const dateKey = parsedUtc
      ? `${parsedUtc.getUTCFullYear()}-${String(parsedUtc.getUTCMonth() + 1).padStart(2, "0")}-${String(parsedUtc.getUTCDate()).padStart(2, "0")}`
      : String(transaction.date || "unknown");

    let label = dateKey;
    if (dateKey === todayKey) {
      label = "Today";
    } else if (dateKey === yesterdayKey) {
      label = "Yesterday";
    } else if (parsedUtc) {
      label = parsedUtc.toLocaleDateString("en-GB", {
        weekday: "long",
        day: "numeric",
        month: "long",
        timeZone: "UTC",
      });
    }

    const existing = grouped.get(dateKey);
    if (existing) {
      existing.items.push(transaction);
    } else {
      grouped.set(dateKey, { dateKey, label, items: [transaction] });
    }
  }

  return Array.from(grouped.values()).sort((first, second) =>
    second.dateKey.localeCompare(first.dateKey),
  );
}

export function parseGbpAmountMinor(rawInput: string): number | null {
  const cleaned = rawInput.trim().replace(/[£,\s]/g, "");
  if (!cleaned) return null;
  const parsed = Number(cleaned);
  if (!Number.isFinite(parsed)) return Number.NaN;
  return Math.round(parsed * 100);
}

export interface TransactionFormValues {
  id?: string;
  type: TransactionType;
  amountText: string;
  note: string;
  date: Date;
  accountId: string;
  transferToAccountId: string;
  categoryId: string;
  expenseNature: string;
  scope: TransactionScope;
  status: TransactionStatus;
  responsibilityType: ResponsibilityType;
  payerRole: PayerRole;
  allocationMode: AllocationMode;
  customMyShareText: string;
  currentUserId: string | null;
  partnerId: string | null;
  includeSplitFields: boolean;
}

export function validateAndBuildTransactionPayload(
  values: TransactionFormValues,
): { payload?: TransactionPayload; error?: string } {
  const amountMinor = parseGbpAmountMinor(values.amountText);
  if (amountMinor === null || Number.isNaN(amountMinor) || amountMinor < 1) {
    return { error: "Enter a valid amount of at least £0.01." };
  }

  const trimmedAccountId = values.accountId.trim();
  if (!trimmedAccountId) {
    return { error: "Select an account before saving." };
  }

  if (values.type === "transfer") {
    const trimmedDestination = values.transferToAccountId.trim();
    if (!trimmedDestination) {
      return { error: "Select a destination account for this transfer." };
    }
    if (trimmedDestination === trimmedAccountId) {
      return { error: "Choose two different accounts for an internal transfer." };
    }
  }

  const isPrivate = values.scope === "private";
  const supportsSplits = values.type === "expense" || values.type === "refund";
  const effectiveResponsibility: ResponsibilityType =
    !supportsSplits || isPrivate ? "personal" : values.responsibilityType;

  const payload: TransactionPayload = {
    ...(values.id ? { id: values.id } : {}),
    account_id: trimmedAccountId,
    amount: Number((amountMinor / 100).toFixed(2)),
    type: values.type,
    date: formatLocalYmd(values.date),
    note: values.note.trim() || null,
    scope: values.scope,
    is_hidden: isPrivate,
    status: values.status,
    responsibility_type: effectiveResponsibility,
    category_id:
      values.type === "transfer" ? null : values.categoryId.trim() || null,
    expense_nature:
      values.type === "expense" ? values.expenseNature.trim() || "one-off" : null,
  };

  if (values.type === "transfer") {
    payload.transfer_to_account_id = values.transferToAccountId.trim();
    return { payload };
  }

  if (supportsSplits) {
    if (values.payerRole === "joint") {
      payload.paid_by_id = null;
    } else if (values.payerRole === "partner" && values.partnerId) {
      payload.paid_by_id = values.partnerId;
    } else if (values.currentUserId) {
      payload.paid_by_id = values.currentUserId;
    }

    if (values.includeSplitFields) {
      if (isPrivate && values.allocationMode !== "mine") {
        return {
          error:
            "Private transactions cannot be split with a partner. Change privacy to Shared or Household first.",
        };
      }

      if (
        (values.allocationMode === "equal_split" ||
          values.allocationMode === "partner" ||
          values.allocationMode === "custom") &&
        !values.partnerId
      ) {
        return {
          error: "Link a partner in Settings before splitting a transaction.",
        };
      }

      payload.allocation_mode = isPrivate ? "mine" : values.allocationMode;

      if (payload.allocation_mode === "custom") {
        if (!values.currentUserId || !values.partnerId) {
          return {
            error: "Sign in and link a partner to use custom split amounts.",
          };
        }
        const myShareMinor = parseGbpAmountMinor(values.customMyShareText);
        if (
          myShareMinor === null ||
          Number.isNaN(myShareMinor) ||
          myShareMinor < 0 ||
          myShareMinor > amountMinor
        ) {
          return {
            error:
              "Enter your custom share between £0.00 and the total transaction amount.",
          };
        }
        const partnerShareMinor = amountMinor - myShareMinor;
        payload.allocations = [
          { user_id: values.currentUserId, amount_minor: myShareMinor },
          { user_id: values.partnerId, amount_minor: partnerShareMinor },
        ];
      }
    }
  }

  return { payload };
}
