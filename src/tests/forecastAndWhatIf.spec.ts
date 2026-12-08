import * as fs from "fs";
import * as path from "path";
import apiClient from "../services/core/apiClient";
import { ForecastService } from "../services/forecast/forecast";
import { ScenariosService } from "../services/scenarios/scenarios";
import {
  buildSvgLineGeometry,
  filterLoanCompletionMilestones,
  formatCompactGbp,
  formatForecastMonthKey,
  formatSignedGbpDelta,
  getAssumptionModeMeta,
  getMilestoneMeta,
} from "../utils/forecastFormatting";
import {
  buildScenarioParametersFromForm,
  buildScenarioPresetTemplates,
  createInitialFormValuesForTemplate,
  getScenarioTemplateById,
  parseScenarioParametersToForm,
  validateScenarioForm,
} from "../utils/scenarioTemplates";

jest.mock("../services/core/apiClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe("Phase 11, Milestone 11.6 — 24-Month Cash Flow Forecast & What-If Simulator", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("wires ForecastService.getForecast and ScenariosService CRUD / simulate / convert routes cleanly", async () => {
    (apiClient.get as jest.Mock).mockResolvedValueOnce({ months: [] });
    await ForecastService.getForecast({
      months: 24,
      view: "household",
      mode: "conservative",
    });
    expect(apiClient.get).toHaveBeenCalledWith(
      "/forecast?months=24&view=household&mode=conservative",
    );

    (apiClient.get as jest.Mock).mockResolvedValueOnce([]);
    await ScenariosService.getAll("personal");
    expect(apiClient.get).toHaveBeenCalledWith("/scenarios?view=personal");

    (apiClient.post as jest.Mock).mockResolvedValueOnce({ id: "sc-1" });
    await ScenariosService.create({
      name: "New Sofa",
      scenario_type: "purchase",
      owner_scope: "personal",
      parameters: { total_cost_minor: 90000 },
    });
    expect(apiClient.post).toHaveBeenCalledWith("/scenarios", {
      name: "New Sofa",
      scenario_type: "purchase",
      owner_scope: "personal",
      parameters: { total_cost_minor: 90000 },
    });

    (apiClient.post as jest.Mock).mockResolvedValueOnce({
      mutatedRealData: false,
    });
    await ScenariosService.simulate({
      scenario_id: "sc-1",
      months: 12,
      mode: "expected",
      view: "personal",
    });
    expect(apiClient.post).toHaveBeenCalledWith("/scenarios/simulate", {
      scenario_id: "sc-1",
      months: 12,
      mode: "expected",
      view: "personal",
    });

    (apiClient.post as jest.Mock).mockResolvedValueOnce({
      convertedAt: "2026-12-08T00:00:00Z",
    });
    await ScenariosService.convert("sc-1", { confirm: true, months: 24 });
    expect(apiClient.post).toHaveBeenCalledWith("/scenarios/sc-1/convert", {
      confirm: true,
      months: 24,
    });

    (apiClient.delete as jest.Mock).mockResolvedValueOnce({ success: true });
    await ScenariosService.delete("sc-1");
    expect(apiClient.delete).toHaveBeenCalledWith("/scenarios/sc-1");
  });

  it("formats forecast labels, milestones, compact GBP, and SVG geometry safely across edge cases", () => {
    expect(formatForecastMonthKey("2027-02")).toBe("Feb 2027");
    expect(formatCompactGbp(12450)).toBe("£12.4k");
    expect(formatCompactGbp(1000)).toBe("£1k");
    expect(formatCompactGbp(-850)).toBe("-£850");
    expect(formatSignedGbpDelta(245.5)).toBe("+£245.50");
    expect(formatSignedGbpDelta(-90)).toBe("-£90.00");
    expect(formatSignedGbpDelta(0)).toBe("£0.00");

    const validTones = new Set(["primary", "success", "warning", "danger"]);
    for (const mode of ["optimistic", "expected", "conservative"] as const) {
      expect(validTones.has(getAssumptionModeMeta(mode).tone)).toBe(true);
    }
    for (const type of [
      "loan_completion",
      "promo_expiry",
      "savings_goal_reached",
      "cash_shortage",
      "below_buffer",
    ] as const) {
      expect(validTones.has(getMilestoneMeta(type).tone)).toBe(true);
    }

    const jumps = filterLoanCompletionMilestones([
      {
        type: "loan_completion",
        date: "2027-06-15",
        month: "2027-06",
        title: "Monzo Loan Paid Off",
        detail: "Completed",
        entityId: "d1",
        amountMinor: 0,
        amount: 0,
        monthlyDisposableRecovered: 127.23,
      },
      {
        type: "promo_expiry",
        date: "2027-02-15",
        month: "2027-02",
        title: "Barclaycard Promo Ends",
        detail: "Promo ends",
        entityId: "d2",
        amountMinor: 128000,
        amount: 1280,
      },
    ]);
    expect(jumps).toHaveLength(1);
    expect(jumps[0].title).toBe("Monzo Loan Paid Off");

    // Negative crossing + safe buffer reference + dual overlay
    const dual = buildSvgLineGeometry({
      values: [1200, 400, -350, 200],
      secondaryValues: [1200, 1100, 1050, 1300],
      width: 320,
      height: 176,
      referenceValue: 500,
    });
    expect(dual.primary.points).toHaveLength(4);
    expect(dual.secondary?.points).toHaveLength(4);
    expect(dual.primary.zeroY).not.toBeNull();
    expect(dual.primary.referenceY).not.toBeNull();
    expect(dual.primary.linePath.startsWith("M ")).toBe(true);

    // Strictly non-negative trajectory never drops floor below £0 or draws negative zero line
    const positiveOnly = buildSvgLineGeometry({
      values: [8351.47, 15524.86, 34218.36],
      width: 320,
      height: 176,
      referenceValue: 250,
    });
    expect(positiveOnly.primary.minValue).toBeGreaterThanOrEqual(0);
    expect(positiveOnly.primary.dataMin).toBe(8351.47);
    expect(positiveOnly.primary.dataMax).toBe(34218.36);
    expect(positiveOnly.primary.zeroY).toBeNull();
    expect(positiveOnly.primary.referenceY).not.toBeNull();

    // Flat zero array should never produce NaN coordinates
    const flat = buildSvgLineGeometry({
      values: [0, 0, 0],
      width: 300,
      height: 160,
    });
    expect(flat.primary.points.every((p) => Number.isFinite(p.y))).toBe(true);

    // Empty array returns cleanly
    const empty = buildSvgLineGeometry({
      values: [],
      width: 300,
      height: 160,
    });
    expect(empty.primary.points).toHaveLength(0);
  });

  it("includes all 13 PRD scenario presets, converts GBP/APR accurately, and validates form inputs", () => {
    const templates = buildScenarioPresetTemplates(new Date("2026-12-08T00:00:00Z"));
    const ids = templates.map((t) => t.id);

    expect(ids).toEqual([
      "purchase",
      "vehicle",
      "phone_finance",
      "personal_loan",
      "credit_payoff",
      "balance_transfer",
      "asset_sale",
      "savings_change",
      "holiday",
      "salary_change",
      "income_loss",
      "unexpected_repair",
      "debt_consolidation",
    ]);

    const vehicleTpl = getScenarioTemplateById("vehicle");
    const vehicleForm = createInitialFormValuesForTemplate(vehicleTpl);
    const vehicleParams = buildScenarioParametersFromForm(
      "Family Estate Upgrade",
      vehicleTpl,
      vehicleForm,
    );
    expect(vehicleParams.total_cost_minor).toBe(1200000);
    expect(vehicleParams.upfront_deposit_minor).toBe(200000);
    expect(vehicleParams.apr_bps).toBe(790);
    expect(vehicleParams.term_months).toBe(36);
    expect(vehicleParams.monthly_running_cost_minor).toBe(6000);

    const parsedBack = parseScenarioParametersToForm("vehicle", vehicleParams);
    expect(parsedBack.total_cost_minor).toBe("12000");
    expect(parsedBack.apr_bps).toBe("7.9");
    expect(parsedBack.term_months).toBe("36");

    // Negative validation checks
    expect(validateScenarioForm("   ", vehicleTpl, vehicleForm)).toContain(
      "Enter a scenario name",
    );
    expect(
      validateScenarioForm("Bad Date", vehicleTpl, {
        ...vehicleForm,
        start_date: "01/02/2027",
      }),
    ).toContain("YYYY-MM-DD");
    expect(
      validateScenarioForm("Bad Cost", vehicleTpl, {
        ...vehicleForm,
        total_cost_minor: "-500",
      }),
    ).toContain("cannot be negative");

    // Signed currency allows negative deltas (e.g. trimming monthly savings)
    const savingsTpl = getScenarioTemplateById("savings_change");
    const savingsValues = {
      ...createInitialFormValuesForTemplate(savingsTpl),
      monthly_savings_delta_minor: "-100",
    };
    expect(validateScenarioForm("Pause Savings", savingsTpl, savingsValues)).toBeNull();
    const savingsParams = buildScenarioParametersFromForm(
      "Pause Savings",
      savingsTpl,
      savingsValues,
    );
    expect(savingsParams.monthly_savings_delta_minor).toBe(-10000);
  });

  it("enforces <500 lines, zero emojis, zero ...radius, zero supabase.from(), and full AnalyticsScreen wiring", () => {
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
    const tsxFiles = [
      screenFile,
      ...fs
        .readdirSync(componentsDir)
        .filter((name) => name.endsWith(".tsx"))
        .map((name) => path.join(componentsDir, name)),
    ];

    expect(tsxFiles.length).toBeGreaterThanOrEqual(15);
    const emojiRe = /\p{Extended_Pictographic}/u;

    for (const file of tsxFiles) {
      const source = fs.readFileSync(file, "utf8");
      const lineCount = source.split(/\r?\n/).length;
      expect(lineCount).toBeLessThan(500);
      expect(emojiRe.test(source)).toBe(false);
      expect(source).not.toMatch(/\.\.\.radius\b/);
      expect(source).not.toContain("supabase.from(");
    }

    const screenSource = fs.readFileSync(screenFile, "utf8");
    expect(screenSource).toContain("useRefreshOnAiMutation");
    expect(screenSource).toContain("SpendingAnalyticsView");
    expect(screenSource).toContain("ForecastView");
    expect(screenSource).toContain("WhatIfSimulatorView");

    const hooksDir = path.resolve(__dirname, "..", "hooks");
    for (const hookName of [
      "useCashflowForecast.ts",
      "useWhatIfSimulator.ts",
    ]) {
      const hookSource = fs.readFileSync(path.join(hooksDir, hookName), "utf8");
      expect(hookSource).not.toContain("supabase.from(");
    }
  });
});
