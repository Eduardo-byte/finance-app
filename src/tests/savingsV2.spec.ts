import * as fs from "fs";
import * as path from "path";
import apiClient from "../services/core/apiClient";
import { SavingsService } from "../services/savings/savings";
import {
  computeGoalProgress,
  formatCoverageMonths,
  formatGoalTypeLabel,
  resolveMonthlyContribution,
} from "../utils/savingsMetrics";

jest.mock("../services/core/apiClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe("Phase 10, Milestone 10.5 — Savings Resilience & Internal Transfers UI", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("wires SavingsService resilience, contribution history, contribute, and withdraw routes", async () => {
    (apiClient.get as jest.Mock).mockResolvedValueOnce({
      emergencyFundCoverageMonths: 6.01,
    });
    await SavingsService.getResilience("household");
    expect(apiClient.get).toHaveBeenCalledWith(
      "/savings/resilience?view=household",
    );

    (apiClient.get as jest.Mock).mockResolvedValueOnce([]);
    await SavingsService.getContributions("goal-1");
    expect(apiClient.get).toHaveBeenCalledWith("/savings/goal-1/contributions");

    (apiClient.post as jest.Mock).mockResolvedValueOnce({ goal: { id: "goal-1" } });
    await SavingsService.contribute("goal-1", {
      amount: 250,
      from_account_id: "acc-hsbc",
      note: "Payday transfer",
    });
    expect(apiClient.post).toHaveBeenCalledWith("/savings/goal-1/contribute", {
      amount: 250,
      from_account_id: "acc-hsbc",
      note: "Payday transfer",
    });

    (apiClient.post as jest.Mock).mockResolvedValueOnce({ goal: { id: "goal-1" } });
    await SavingsService.withdraw("goal-1", {
      amount: 100,
      to_account_id: "acc-hsbc",
      reason_kind: "emergency_use",
      note: "Boiler repair",
    });
    expect(apiClient.post).toHaveBeenCalledWith("/savings/goal-1/withdraw", {
      amount: 100,
      to_account_id: "acc-hsbc",
      reason_kind: "emergency_use",
      note: "Boiler repair",
    });
  });

  it("computes nullish-safe goal progress and formats resilience labels cleanly", () => {
    expect(computeGoalProgress(null, undefined)).toEqual({
      current: 0,
      target: 0,
      remaining: 0,
      ratio: 0,
      percent: 0,
      achieved: false,
    });

    expect(computeGoalProgress(4500, 5000)).toEqual({
      current: 4500,
      target: 5000,
      remaining: 500,
      ratio: 0.9,
      percent: 90,
      achieved: false,
    });

    expect(computeGoalProgress(5200, 5000)).toEqual({
      current: 5200,
      target: 5000,
      remaining: 0,
      ratio: 1,
      percent: 100,
      achieved: true,
    });

    expect(formatCoverageMonths(6.01)).toBe("6.0 mo");
    expect(formatCoverageMonths(null)).toBe("Not set");
    expect(formatGoalTypeLabel("annual_mot")).toBe("Annual MOT");
    expect(
      resolveMonthlyContribution({ monthly_contribution_minor: 25000 }),
    ).toBe(250);
  });

  it("enforces <500 lines, zero emojis, non-danger savings progress bar (zero autoColor), and live refresh guards", () => {
    const hubDir = path.resolve(__dirname, "..", "components", "money-hub");
    const files = [
      "SavingsTab.tsx",
      "SavingsResilienceCard.tsx",
      "SavingGoalCard.tsx",
      "SavingGoalModal.tsx",
      "SavingTransferModal.tsx",
    ].map((name) => path.join(hubDir, name));

    const emojiRe = /\p{Extended_Pictographic}/u;

    for (const file of files) {
      const source = fs.readFileSync(file, "utf8");
      const lineCount = source.split(/\r?\n/).length;
      expect(lineCount).toBeLessThan(500);
      expect(emojiRe.test(source)).toBe(false);
      // Savings progress bars must NEVER use autoColor (which turns red at >=90%)
      expect(source).not.toContain("autoColor");
    }

    const savingsTabSource = fs.readFileSync(files[0], "utf8");
    const resilienceCardSource = fs.readFileSync(files[1], "utf8");
    expect(savingsTabSource).toContain("useRefreshOnAiMutation");
    expect(resilienceCardSource).toContain("Emergency Fund Coverage");
    expect(resilienceCardSource).toContain("Protected");
    expect(resilienceCardSource).toContain("Allocated");
    expect(resilienceCardSource).toContain("Unallocated");
    expect(resilienceCardSource).toContain("Repeated Emergency Fund Withdrawals");
  });
});
