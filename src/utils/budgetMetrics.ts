import { BudgetRecord } from "../services/budgets/budgets";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

const SHORT_MONTH_NAMES = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export interface BudgetTransactionRef {
  id: string;
  category_id?: string | null;
  type: string;
  amount: number;
}

export interface BudgetUsageSummary {
  spent: number;
  remaining: number;
  progress: number;
  transactionCount: number;
  status: "on_track" | "near_limit" | "over_budget";
}

export interface BudgetsTotalsSummary {
  totalBudgeted: number;
  totalSpent: number;
  totalRemaining: number;
  overallProgress: number;
}

export function stepMonthYear(
  month: number,
  year: number,
  deltaMonths: number,
): { month: number; year: number } {
  const zeroIndexed = (year * 12 + (month - 1)) + deltaMonths;
  const nextYear = Math.floor(zeroIndexed / 12);
  const nextMonth = ((zeroIndexed % 12) + 12) % 12 + 1;
  return { month: nextMonth, year: nextYear };
}

export function formatMonthYearLabel(month: number, year: number): string {
  const safeMonth = Math.min(12, Math.max(1, month));
  return `${MONTH_NAMES[safeMonth - 1]} ${year}`;
}

export function formatShortMonthYear(month: number, year: number): string {
  const safeMonth = Math.min(12, Math.max(1, month));
  return `${SHORT_MONTH_NAMES[safeMonth - 1]} ${year}`;
}

export function getMonthDateRange(
  month: number,
  year: number,
): { start: string; end: string } {
  const paddedMonth = String(month).padStart(2, "0");
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const paddedLastDay = String(lastDay).padStart(2, "0");
  return {
    start: `${year}-${paddedMonth}-01`,
    end: `${year}-${paddedMonth}-${paddedLastDay}`,
  };
}

export function getBudgetCategoryName(budget: BudgetRecord): string {
  if (!budget.categories) return "Category";
  if (Array.isArray(budget.categories)) {
    return budget.categories[0]?.name || "Category";
  }
  return budget.categories.name || "Category";
}

export function calculateBudgetUsage(
  budget: Pick<BudgetRecord, "category_id" | "amount">,
  transactions: BudgetTransactionRef[],
): BudgetUsageSummary {
  let spentMinor = 0;
  let transactionCount = 0;

  for (const transaction of transactions) {
    if (transaction.category_id !== budget.category_id) continue;
    const normalizedType = (transaction.type || "").toLowerCase();
    const absMinor = Math.round(Math.abs(Number(transaction.amount) || 0) * 100);

    if (normalizedType === "expense") {
      spentMinor += absMinor;
      transactionCount += 1;
    } else if (normalizedType === "refund") {
      spentMinor -= absMinor;
      transactionCount += 1;
    }
  }

  const clampedSpentMinor = Math.max(0, spentMinor);
  const limitMinor = Math.max(0, Math.round((Number(budget.amount) || 0) * 100));
  const remainingMinor = limitMinor - clampedSpentMinor;
  const progress = limitMinor > 0 ? clampedSpentMinor / limitMinor : 0;

  let status: BudgetUsageSummary["status"] = "on_track";
  if (progress > 1) {
    status = "over_budget";
  } else if (progress >= 0.8) {
    status = "near_limit";
  }

  return {
    spent: clampedSpentMinor / 100,
    remaining: remainingMinor / 100,
    progress,
    transactionCount,
    status,
  };
}

export function summarizeBudgetsTotals(
  budgets: Pick<BudgetRecord, "category_id" | "amount">[],
  transactions: BudgetTransactionRef[],
): BudgetsTotalsSummary {
  let totalBudgetedMinor = 0;
  let totalSpentMinor = 0;

  for (const budget of budgets) {
    const usage = calculateBudgetUsage(budget, transactions);
    totalBudgetedMinor += Math.max(
      0,
      Math.round((Number(budget.amount) || 0) * 100),
    );
    totalSpentMinor += Math.round(usage.spent * 100);
  }

  const totalRemainingMinor = totalBudgetedMinor - totalSpentMinor;
  const overallProgress =
    totalBudgetedMinor > 0 ? totalSpentMinor / totalBudgetedMinor : 0;

  return {
    totalBudgeted: totalBudgetedMinor / 100,
    totalSpent: totalSpentMinor / 100,
    totalRemaining: totalRemainingMinor / 100,
    overallProgress,
  };
}
