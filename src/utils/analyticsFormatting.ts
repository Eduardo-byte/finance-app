import {
  AnalyticsCycleMode,
  AnalyticsFilterMode,
  AnalyticsInsightSeverity,
} from "../services/analytics/analytics";
import { formatGbp, parseDateToUtc } from "./formatters";

export type AnalyticsSemanticTone = "danger" | "warning" | "primary" | "success";

/**
 * Always construct month anchors on day 1 so stepping across short months
 * (e.g. Jan 31 + 1 month) never overflows and skips February.
 */
export function createClampedMonthDate(
  year: number,
  monthIndex: number,
): Date {
  return new Date(year, monthIndex, 1);
}

export function stepAnalyticsMonth(currentDate: Date, offset: number): Date {
  return createClampedMonthDate(
    currentDate.getFullYear(),
    currentDate.getMonth() + offset,
  );
}

export function isSameCalendarMonth(first: Date, second: Date): boolean {
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth()
  );
}

export function formatAnalyticsMonthLabel(date: Date): string {
  return date.toLocaleDateString("en-GB", {
    month: "long",
    year: "numeric",
  });
}

/**
 * Backend returns [startDate, endDate) with an exclusive endDate.
 * Subtract 1 UTC day from endDate to present an inclusive UK date window.
 */
export function formatExclusivePeriodWindow(
  startDate?: string | null,
  endDate?: string | null,
): string {
  const start = parseDateToUtc(startDate);
  const exclusiveEnd = parseDateToUtc(endDate);
  if (!start || !exclusiveEnd) return "";

  const inclusiveEnd = new Date(exclusiveEnd.getTime() - 24 * 60 * 60 * 1000);
  const sameYear = start.getUTCFullYear() === inclusiveEnd.getUTCFullYear();

  const startLabel = start.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    ...(sameYear ? {} : { year: "numeric" }),
    timeZone: "UTC",
  });
  const endLabel = inclusiveEnd.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });

  return `${startLabel} – ${endLabel}`;
}

export function formatPercentShare(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "0%";
  const rounded = Number(value.toFixed(1));
  return Number.isInteger(rounded) ? `${rounded}%` : `${rounded.toFixed(1)}%`;
}

export function formatSpendVsAverageCopy(
  delta: number,
  percent: number | null,
  averageMonthlySpend: number,
): string {
  if (averageMonthlySpend <= 0 || percent === null) {
    return "No trailing monthly spending average yet for comparison.";
  }

  if (percent <= -99.9) {
    return `No spending recorded in this period yet (usual average ${formatGbp(averageMonthlySpend)}).`;
  }

  const absDelta = Math.abs(delta);
  if (absDelta < 1) {
    return `In line with your ${formatGbp(averageMonthlySpend)} monthly average.`;
  }

  const direction = delta > 0 ? "above" : "below";
  const sign = percent > 0 ? "+" : "";
  return `${formatGbp(absDelta)} ${direction} your ${formatGbp(averageMonthlySpend)} average (${sign}${percent.toFixed(1)}%).`;
}

export function getRecurringDirectionMeta(
  direction: "rising" | "stable" | "falling",
): { label: string; tone: AnalyticsSemanticTone } {
  switch (direction) {
    case "rising":
      return { label: "Rising", tone: "warning" };
    case "falling":
      return { label: "Falling", tone: "success" };
    default:
      return { label: "Stable", tone: "primary" };
  }
}

export function getInsightSeverityMeta(severity: AnalyticsInsightSeverity): {
  label: string;
  tone: AnalyticsSemanticTone;
} {
  switch (severity) {
    case "action_needed":
      return { label: "Action needed", tone: "danger" };
    case "notice":
      return { label: "Heads up", tone: "warning" };
    default:
      return { label: "Note", tone: "primary" };
  }
}

export function getScopeFilterLabel(filter: AnalyticsFilterMode): string {
  switch (filter) {
    case "my_share":
      return "My Share";
    case "household":
      return "Household";
    default:
      return "Combined";
  }
}

export function getCycleModeLabel(cycleMode: AnalyticsCycleMode): string {
  return cycleMode === "payday" ? "Payday Cycle" : "Calendar Month";
}

export function formatMerchantCountLabel(count: number): string {
  const safeCount = Math.max(1, Math.round(count));
  return safeCount === 1 ? "1 payment" : `${safeCount} payments`;
}
