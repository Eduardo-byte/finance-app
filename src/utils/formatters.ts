export function formatGbp(
  value: number,
  options: { showSign?: boolean; decimals?: number } = {},
): string {
  const { showSign = false, decimals = 2 } = options;
  const safeValue = Number.isFinite(value) ? value : 0;
  const absoluteFormatted = Math.abs(safeValue).toLocaleString("en-GB", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });

  if (safeValue < 0) {
    return `-£${absoluteFormatted}`;
  }
  if (showSign && safeValue > 0) {
    return `+£${absoluteFormatted}`;
  }
  return `£${absoluteFormatted}`;
}

export function parseDateToUtc(dateInput?: string | null): Date | null {
  if (!dateInput) return null;
  const trimmed = dateInput.trim();
  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (ymdMatch) {
    const year = Number(ymdMatch[1]);
    const month = Number(ymdMatch[2]);
    const day = Number(ymdMatch[3]);
    return new Date(Date.UTC(year, month - 1, day));
  }
  const parsed = new Date(trimmed);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export function formatShortDateUtc(dateInput?: string | null): string {
  const parsed = parseDateToUtc(dateInput);
  if (!parsed) return "";
  return parsed.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function formatMonthYearUtc(dateInput?: string | null): string {
  const parsed = parseDateToUtc(dateInput);
  if (!parsed) return "";
  return parsed.toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function daysUntilUtcDate(
  dateInput?: string | null,
  referenceDate: Date = new Date(),
): number | null {
  const target = parseDateToUtc(dateInput);
  if (!target) return null;
  const todayUtc = Date.UTC(
    referenceDate.getUTCFullYear(),
    referenceDate.getUTCMonth(),
    referenceDate.getUTCDate(),
  );
  const targetUtc = Date.UTC(
    target.getUTCFullYear(),
    target.getUTCMonth(),
    target.getUTCDate(),
  );
  return Math.round((targetUtc - todayUtc) / (1000 * 60 * 60 * 24));
}
