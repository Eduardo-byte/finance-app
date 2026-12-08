import * as fs from "fs";
import * as path from "path";
import apiClient from "../services/core/apiClient";
import { AnalyticsService } from "../services/analytics/analytics";
import {
  createClampedMonthDate,
  formatAnalyticsMonthLabel,
  formatExclusivePeriodWindow,
  formatMerchantCountLabel,
  formatPercentShare,
  formatSpendVsAverageCopy,
  getCycleModeLabel,
  getInsightSeverityMeta,
  getRecurringDirectionMeta,
  getScopeFilterLabel,
  isSameCalendarMonth,
  stepAnalyticsMonth,
} from "../utils/analyticsFormatting";

jest.mock("../services/core/apiClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
  },
}));

describe("Phase 11, Milestone 11.5 — Analytics Spending & Factual Insights View", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("forwards month, year, filter, and cycle_mode cleanly in AnalyticsService.getAnalytics", async () => {
    (apiClient.get as jest.Mock).mockResolvedValueOnce({ summary: {} });
    await AnalyticsService.getAnalytics({
      month: "12",
      year: "2026",
      filter: "my_share",
      cycle_mode: "payday",
    });
    expect(apiClient.get).toHaveBeenCalledWith(
      "/analytics?month=12&year=2026&filter=my_share&cycle_mode=payday",
    );

    (apiClient.get as jest.Mock).mockResolvedValueOnce({ summary: {} });
    await AnalyticsService.getAnalytics({
      month: "2",
      year: "2026",
    });
    expect(apiClient.get).toHaveBeenCalledWith("/analytics?month=2&year=2026");
  });

  it("clamps month stepping to day 1 so the 29th-31st never skips February or 30-day months", () => {
    const jan31 = new Date(2026, 0, 31);
    const feb = stepAnalyticsMonth(jan31, 1);
    expect(feb.getFullYear()).toBe(2026);
    expect(feb.getMonth()).toBe(1);
    expect(feb.getDate()).toBe(1);

    const leapJan31 = new Date(2024, 0, 31);
    const leapFeb = stepAnalyticsMonth(leapJan31, 1);
    expect(leapFeb.getFullYear()).toBe(2024);
    expect(leapFeb.getMonth()).toBe(1);
    expect(leapFeb.getDate()).toBe(1);

    const mar31 = new Date(2026, 2, 31);
    const prevFeb = stepAnalyticsMonth(mar31, -1);
    expect(prevFeb.getFullYear()).toBe(2026);
    expect(prevFeb.getMonth()).toBe(1);
    expect(prevFeb.getDate()).toBe(1);

    const dec31 = new Date(2026, 11, 31);
    const nextJan = stepAnalyticsMonth(dec31, 1);
    expect(nextJan.getFullYear()).toBe(2027);
    expect(nextJan.getMonth()).toBe(0);
    expect(nextJan.getDate()).toBe(1);

    const jan15 = new Date(2026, 0, 15);
    const prevDec = stepAnalyticsMonth(jan15, -1);
    expect(prevDec.getFullYear()).toBe(2025);
    expect(prevDec.getMonth()).toBe(11);
    expect(prevDec.getDate()).toBe(1);

    expect(
      isSameCalendarMonth(
        createClampedMonthDate(2026, 11),
        new Date(2026, 11, 28),
      ),
    ).toBe(true);
    expect(formatAnalyticsMonthLabel(createClampedMonthDate(2026, 1))).toBe(
      "February 2026",
    );
  });

  it("formats exclusive backend [startDate, endDate) windows as inclusive UK ranges", () => {
    expect(formatExclusivePeriodWindow("2026-12-01", "2027-01-01")).toBe(
      "1 Dec – 31 Dec 2026",
    );
    expect(formatExclusivePeriodWindow("2026-11-25", "2026-12-25")).toBe(
      "25 Nov – 24 Dec 2026",
    );
    expect(formatExclusivePeriodWindow("2026-12-25", "2027-01-25")).toBe(
      "25 Dec 2026 – 24 Jan 2027",
    );
    expect(formatExclusivePeriodWindow(null, "2027-01-01")).toBe("");
  });

  it("formats spend-vs-average, recurring direction, merchant counts, and valid theme tones", () => {
    expect(formatSpendVsAverageCopy(120, 8.3, 1450)).toBe(
      "£120.00 above your £1,450.00 average (+8.3%).",
    );
    expect(formatSpendVsAverageCopy(-95.5, -6.5, 1450)).toBe(
      "£95.50 below your £1,450.00 average (-6.5%).",
    );
    expect(formatSpendVsAverageCopy(0.4, 0, 1450)).toBe(
      "In line with your £1,450.00 monthly average.",
    );
    expect(formatSpendVsAverageCopy(-604.65, -100, 604.65)).toBe(
      "No spending recorded in this period yet (usual average £604.65).",
    );
    expect(formatSpendVsAverageCopy(0, null, 0)).toContain(
      "No trailing monthly spending average",
    );

    const validThemeTones = new Set(["danger", "warning", "primary", "success"]);
    for (const direction of ["rising", "stable", "falling"] as const) {
      const meta = getRecurringDirectionMeta(direction);
      expect(validThemeTones.has(meta.tone)).toBe(true);
    }
    for (const severity of ["action_needed", "notice", "info"] as const) {
      const meta = getInsightSeverityMeta(severity);
      expect(validThemeTones.has(meta.tone)).toBe(true);
    }

    expect(formatPercentShare(42.0)).toBe("42%");
    expect(formatPercentShare(42.54)).toBe("42.5%");
    expect(formatPercentShare(0)).toBe("0%");
    expect(formatMerchantCountLabel(1)).toBe("1 payment");
    expect(formatMerchantCountLabel(4)).toBe("4 payments");
    expect(getScopeFilterLabel("my_share")).toBe("My Share");
    expect(getScopeFilterLabel("household")).toBe("Household");
    expect(getScopeFilterLabel("combined")).toBe("Combined");
    expect(getCycleModeLabel("payday")).toBe("Payday Cycle");
    expect(getCycleModeLabel("calendar")).toBe("Calendar Month");
  });

  it("enforces <500 lines, zero emojis, zero ...radius spread, zero supabase.from(), and 3-mode switcher guardrails", () => {
    const screenFile = path.resolve(
      __dirname,
      "..",
      "screens",
      "analytics",
      "AnalyticsScreen.tsx",
    );
    const componentsDir = path.resolve(
      __dirname,
      "..",
      "components",
      "analytics",
    );
    const hookFile = path.resolve(
      __dirname,
      "..",
      "hooks",
      "useSpendingAnalytics.ts",
    );

    const tsxFiles = [
      screenFile,
      ...fs
        .readdirSync(componentsDir)
        .filter((name) => name.endsWith(".tsx"))
        .map((name) => path.join(componentsDir, name)),
    ];

    expect(tsxFiles.length).toBeGreaterThanOrEqual(7);
    const emojiRe = /\p{Extended_Pictographic}/u;

    for (const file of tsxFiles) {
      const source = fs.readFileSync(file, "utf8");
      const lines = source.split(/\r?\n/).length;
      expect(lines).toBeLessThan(500);
      expect(emojiRe.test(source)).toBe(false);
      expect(source).not.toMatch(/\.\.\.radius\b/);
      expect(source).not.toContain("supabase.from(");
      expect(source).not.toContain("budgetHealth");
    }

    const hookSource = fs.readFileSync(hookFile, "utf8");
    expect(hookSource).not.toContain("supabase.from(");
    expect(hookSource).toContain("stepAnalyticsMonth");

    const screenSource = fs.readFileSync(screenFile, "utf8");
    expect(screenSource).toContain("useRefreshOnAiMutation");
    expect(screenSource).toContain("withSafeArea={false}");
    expect(screenSource).toContain("paddingTop: 0");
    expect(screenSource).toContain("Spending & Cash Flow");
    expect(screenSource).toContain("24-Month Forecast");
    expect(screenSource).toContain("What-If Simulator");
  });
});
