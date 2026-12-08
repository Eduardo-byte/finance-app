import {
  ForecastAssumptionMode,
  ForecastMilestone,
  ForecastMilestoneType,
  ForecastMonthPoint,
  ForecastSnapshot,
} from "../services/forecast/forecast";
import { formatGbp, parseDateToUtc } from "./formatters";

export type ForecastTrajectoryMetric =
  | "spendable"
  | "savings"
  | "debt"
  | "net_worth";

export type ForecastSemanticTone = "primary" | "success" | "warning" | "danger";

export const FORECAST_METRIC_OPTIONS: {
  id: ForecastTrajectoryMetric;
  label: string;
}[] = [
  { id: "spendable", label: "Balance" },
  { id: "savings", label: "Savings" },
  { id: "debt", label: "Debt" },
  { id: "net_worth", label: "Net Worth" },
];

export function formatForecastMonthKey(monthKey?: string | null): string {
  if (!monthKey || !/^\d{4}-\d{2}$/.test(monthKey)) {
    return monthKey || "";
  }
  const parsed = parseDateToUtc(`${monthKey}-01`);
  if (!parsed) return monthKey;
  return parsed.toLocaleDateString("en-GB", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function formatCompactGbp(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? "-" : "";

  if (abs >= 1000000) {
    return `${sign}£${(abs / 1000000).toFixed(1)}m`;
  }
  if (abs >= 10000) {
    return `${sign}£${(abs / 1000).toFixed(1)}k`;
  }
  if (abs >= 1000) {
    const thousands = Number((abs / 1000).toFixed(1));
    return `${sign}£${Number.isInteger(thousands) ? thousands : thousands.toFixed(1)}k`;
  }
  return `${sign}£${Math.round(abs)}`;
}

export function formatSignedGbpDelta(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  if (Math.abs(safe) < 0.005) return "£0.00";
  return formatGbp(safe, { showSign: true });
}

export function getAssumptionModeMeta(mode: ForecastAssumptionMode): {
  label: string;
  shortNote: string;
  tone: ForecastSemanticTone;
} {
  switch (mode) {
    case "optimistic":
      return {
        label: "Optimistic",
        shortNote: "100% income, -10% variable spend",
        tone: "success",
      };
    case "conservative":
      return {
        label: "Conservative",
        shortNote: "100% income, +15% variable buffer",
        tone: "warning",
      };
    default:
      return {
        label: "Expected",
        shortNote: "100% confirmed baseline",
        tone: "primary",
      };
  }
}

export function getMilestoneMeta(type: ForecastMilestoneType): {
  label: string;
  tone: ForecastSemanticTone;
} {
  switch (type) {
    case "loan_completion":
      return { label: "Debt Paid Off", tone: "success" };
    case "savings_goal_reached":
      return { label: "Goal Reached", tone: "primary" };
    case "promo_expiry":
      return { label: "0% Promo Ends", tone: "warning" };
    case "cash_shortage":
      return { label: "Cash Shortage", tone: "danger" };
    default:
      return { label: "Below Buffer", tone: "warning" };
  }
}

export function filterLoanCompletionMilestones(
  milestones: ForecastMilestone[],
): ForecastMilestone[] {
  return milestones.filter((item) => item.type === "loan_completion");
}

export function getMonthMetricValue(
  month: ForecastMonthPoint,
  metric: ForecastTrajectoryMetric,
): number {
  switch (metric) {
    case "savings":
      return month.closingSavingsBalance;
    case "debt":
      return month.closingDebtBalance;
    case "net_worth":
      return month.netFinancialPosition;
    default:
      return month.closingSpendableBalance;
  }
}

export function getSnapshotMetricValue(
  snapshot: ForecastSnapshot,
  metric: ForecastTrajectoryMetric,
): number {
  switch (metric) {
    case "savings":
      return snapshot.savingsBalance;
    case "debt":
      return snapshot.debtBalance;
    case "net_worth":
      return snapshot.netFinancialPosition;
    default:
      return snapshot.spendableBalance;
  }
}

export interface SvgChartPoint {
  x: number;
  y: number;
  value: number;
  index: number;
}

export interface SvgLineGeometry {
  points: SvgChartPoint[];
  linePath: string;
  areaPath: string;
  minValue: number;
  maxValue: number;
  dataMin: number;
  dataMax: number;
  zeroY: number | null;
  referenceY: number | null;
}

export function buildSvgLineGeometry(options: {
  values: number[];
  secondaryValues?: number[];
  width: number;
  height: number;
  paddingHorizontal?: number;
  paddingVertical?: number;
  referenceValue?: number | null;
}): {
  primary: SvgLineGeometry;
  secondary: SvgLineGeometry | null;
} {
  const {
    values,
    secondaryValues,
    width,
    height,
    paddingHorizontal = 12,
    paddingVertical = 14,
    referenceValue = null,
  } = options;

  const dataValues = [
    ...values,
    ...(secondaryValues || []),
  ].filter((v) => Number.isFinite(v));

  const allValues = [
    ...dataValues,
    ...(referenceValue !== null && Number.isFinite(referenceValue)
      ? [referenceValue]
      : []),
  ].filter((v) => Number.isFinite(v));

  if (allValues.length === 0 || values.length === 0) {
    const empty: SvgLineGeometry = {
      points: [],
      linePath: "",
      areaPath: "",
      minValue: 0,
      maxValue: 0,
      dataMin: 0,
      dataMax: 0,
      zeroY: null,
      referenceY: null,
    };
    return { primary: empty, secondary: null };
  }

  const dataMin = Math.min(...dataValues);
  const dataMax = Math.max(...dataValues);
  let rawMin = Math.min(...allValues);
  let rawMax = Math.max(...allValues);
  const allNonNegative = rawMin >= 0;

  if (Math.abs(rawMax - rawMin) < 1) {
    const pad = Math.max(100, Math.abs(rawMax) * 0.1);
    rawMin -= pad;
    rawMax += pad;
  } else {
    const margin = (rawMax - rawMin) * 0.08;
    rawMin -= margin;
    rawMax += margin;
  }

  if (allNonNegative) {
    rawMin = Math.max(0, rawMin);
  }

  const usableWidth = Math.max(1, width - paddingHorizontal * 2);
  const usableHeight = Math.max(1, height - paddingVertical * 2);
  const bottomY = height - paddingVertical;

  const mapY = (val: number): number => {
    const ratio = (val - rawMin) / (rawMax - rawMin);
    return Number((bottomY - ratio * usableHeight).toFixed(2));
  };

  const buildSingle = (series: number[]): SvgLineGeometry => {
    const stepX =
      series.length > 1 ? usableWidth / (series.length - 1) : 0;
    const points: SvgChartPoint[] = series.map((value, index) => ({
      x: Number(
        (
          paddingHorizontal +
          (series.length === 1 ? usableWidth / 2 : index * stepX)
        ).toFixed(2),
      ),
      y: mapY(value),
      value,
      index,
    }));

    const linePath = points
      .map((pt, idx) => `${idx === 0 ? "M" : "L"} ${pt.x} ${pt.y}`)
      .join(" ");

    const areaPath =
      points.length > 1
        ? `${linePath} L ${points[points.length - 1].x} ${bottomY} L ${points[0].x} ${bottomY} Z`
        : "";

    const zeroY = dataMin < 0 && dataMax > 0 ? mapY(0) : null;
    const referenceY =
      referenceValue !== null &&
      Number.isFinite(referenceValue) &&
      referenceValue >= rawMin &&
      referenceValue <= rawMax
        ? mapY(referenceValue)
        : null;

    return {
      points,
      linePath,
      areaPath,
      minValue: rawMin,
      maxValue: rawMax,
      dataMin,
      dataMax,
      zeroY,
      referenceY,
    };
  };

  return {
    primary: buildSingle(values),
    secondary:
      secondaryValues && secondaryValues.length > 0
        ? buildSingle(secondaryValues)
        : null,
  };
}
