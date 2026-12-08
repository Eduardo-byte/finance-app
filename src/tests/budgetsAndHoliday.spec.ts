import * as fs from "fs";
import * as path from "path";
import apiClient from "../services/core/apiClient";
import { BudgetsService } from "../services/budgets/budgets";
import { TemporaryBudgetsService } from "../services/budgets/temporaryBudgets";
import {
  calculateBudgetUsage,
  formatMonthYearLabel,
  getMonthDateRange,
  stepMonthYear,
  summarizeBudgetsTotals,
} from "../utils/budgetMetrics";

jest.mock("../services/core/apiClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe("Phase 10, Milestone 10.4 — BudgetsTab & Holiday Override Planner", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("passes month and year query parameters and shared/fixed fields through BudgetsService", async () => {
    (apiClient.get as jest.Mock).mockResolvedValueOnce([]);
    await BudgetsService.getAll({ month: 12, year: 2026 });
    expect(apiClient.get).toHaveBeenCalledWith("/budgets?month=12&year=2026");

    (apiClient.post as jest.Mock).mockResolvedValueOnce({ id: "b-1" });
    await BudgetsService.create({
      category_id: "cat-groceries",
      amount: 600,
      month: 12,
      year: 2026,
      is_shared: true,
      expense_kind: "variable",
    });
    expect(apiClient.post).toHaveBeenCalledWith("/budgets", {
      category_id: "cat-groceries",
      amount: 600,
      month: 12,
      year: 2026,
      is_shared: true,
      expense_kind: "variable",
    });

    (apiClient.put as jest.Mock).mockResolvedValueOnce({ id: "b-1" });
    await BudgetsService.update({
      id: "b-1",
      amount: 650,
      is_shared: false,
      expense_kind: "fixed",
    });
    expect(apiClient.put).toHaveBeenCalledWith("/budgets", {
      id: "b-1",
      amount: 650,
      is_shared: false,
      expense_kind: "fixed",
    });
  });

  it("wires TemporaryBudgetsService to /temporary-budgets and /:id/affordability routes", async () => {
    (apiClient.get as jest.Mock).mockResolvedValueOnce([]);
    await TemporaryBudgetsService.getAll();
    expect(apiClient.get).toHaveBeenCalledWith("/temporary-budgets");

    (apiClient.get as jest.Mock).mockResolvedValueOnce({
      availableHolidayBudget: 613.27,
      standardBudgetsModified: false,
    });
    await TemporaryBudgetsService.getAffordability("plan-1");
    expect(apiClient.get).toHaveBeenCalledWith(
      "/temporary-budgets/plan-1/affordability",
    );

    (apiClient.post as jest.Mock).mockResolvedValueOnce({ id: "plan-2" });
    await TemporaryBudgetsService.create({
      name: "Portugal Holiday",
      cycle_start: "2026-12-01",
      cycle_end: "2026-12-31",
      savings_contribution: 500,
      safety_buffer: 100,
      is_shared: true,
      status: "active",
      items: [
        {
          label: "Airport Parking",
          item_kind: "holiday_expense",
          planned_amount: 95,
          planned_date: "2026-12-18",
        },
      ],
    });
    expect(apiClient.post).toHaveBeenCalledWith(
      "/temporary-budgets",
      expect.objectContaining({
        name: "Portugal Holiday",
        savings_contribution: 500,
        safety_buffer: 100,
      }),
    );

    (apiClient.put as jest.Mock).mockResolvedValueOnce({ id: "plan-2" });
    await TemporaryBudgetsService.update({ id: "plan-2", name: "Updated Plan" });
    expect(apiClient.put).toHaveBeenCalledWith(
      "/temporary-budgets?id=plan-2",
      { id: "plan-2", name: "Updated Plan" },
    );

    (apiClient.delete as jest.Mock).mockResolvedValueOnce({ success: true });
    await TemporaryBudgetsService.delete("plan-2");
    expect(apiClient.delete).toHaveBeenCalledWith(
      "/temporary-budgets?id=plan-2",
    );
  });

  it("steps months safely across year boundaries and nets refunds without counting transfers", () => {
    expect(stepMonthYear(12, 2026, 1)).toEqual({ month: 1, year: 2027 });
    expect(stepMonthYear(1, 2026, -1)).toEqual({ month: 12, year: 2025 });
    expect(formatMonthYearLabel(12, 2026)).toBe("December 2026");
    expect(getMonthDateRange(2, 2026)).toEqual({
      start: "2026-02-01",
      end: "2026-02-28",
    });

    const txs = [
      { id: "1", category_id: "cat-1", type: "expense", amount: 120 },
      { id: "2", category_id: "cat-1", type: "refund", amount: 20 },
      { id: "3", category_id: "cat-1", type: "transfer", amount: 500 },
      { id: "4", category_id: "cat-2", type: "expense", amount: 45 },
    ];

    const usage = calculateBudgetUsage(
      { category_id: "cat-1", amount: 200 },
      txs,
    );
    expect(usage.spent).toBe(100);
    expect(usage.remaining).toBe(100);
    expect(usage.progress).toBe(0.5);
    expect(usage.status).toBe("on_track");

    const totals = summarizeBudgetsTotals(
      [
        { category_id: "cat-1", amount: 200 },
        { category_id: "cat-2", amount: 50 },
      ],
      txs,
    );
    expect(totals.totalBudgeted).toBe(250);
    expect(totals.totalSpent).toBe(145);
    expect(totals.totalRemaining).toBe(105);
  });

  it("enforces <500 lines, zero emojis, month/year query wiring, and live refresh guards across Budgets & Holiday files", () => {
    const hubDir = path.resolve(__dirname, "..", "components", "money-hub");
    const files = [
      "BudgetsTab.tsx",
      "MonthlyBudgetsControls.tsx",
      "BudgetCardItem.tsx",
      "BudgetFormModal.tsx",
      "HolidayPlansSection.tsx",
      "HolidayPlanItemRow.tsx",
      "HolidayPlanModal.tsx",
    ].map((name) => path.join(hubDir, name));

    const emojiRe = /\p{Extended_Pictographic}/u;

    for (const file of files) {
      const source = fs.readFileSync(file, "utf8");
      const lineCount = source.split(/\r?\n/).length;
      expect(lineCount).toBeLessThan(500);
      expect(emojiRe.test(source)).toBe(false);
    }

    const budgetsTabSource = fs.readFileSync(files[0], "utf8");
    expect(budgetsTabSource).toContain("useRefreshOnAiMutation");
    expect(budgetsTabSource).toContain("BudgetsService.getAll({ month, year })");
    expect(budgetsTabSource).toContain("Holiday Plans");
  });
});
