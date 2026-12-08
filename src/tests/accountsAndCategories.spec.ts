import * as fs from "fs";
import * as path from "path";
import apiClient from "../services/core/apiClient";
import { AccountsService, AccountRecord } from "../services/accounts/accounts";
import { CategoriesService } from "../services/categories/categories";
import {
  formatAccountPurposeLabel,
  formatInstitutionLabel,
  isAccountSpendable,
  summarizeAccountsPortfolio,
} from "../utils/accountMetrics";

jest.mock("../services/core/apiClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe("Phase 10, Milestone 10.3 — AccountsTab & CategoriesTab Upgrades", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("sends full account purpose, Safe-to-Spend, limit, institution, and joint metadata via AccountsService", async () => {
    (apiClient.post as jest.Mock).mockResolvedValueOnce({ id: "acc-1" });
    await AccountsService.create({
      name: "HSBC Main Current",
      type: "bank",
      balance: 2450.5,
      is_joint: false,
      account_purpose: "spending",
      included_in_safe_to_spend: true,
      institution: "hsbc",
      overdraft_limit_minor: 50000,
      credit_limit_minor: 0,
    });
    expect(apiClient.post).toHaveBeenCalledWith("/accounts", {
      name: "HSBC Main Current",
      type: "bank",
      balance: 2450.5,
      is_joint: false,
      account_purpose: "spending",
      included_in_safe_to_spend: true,
      institution: "hsbc",
      overdraft_limit_minor: 50000,
      credit_limit_minor: 0,
    });

    (apiClient.put as jest.Mock).mockResolvedValueOnce({ id: "acc-2" });
    await AccountsService.update({
      id: "acc-2",
      name: "Barclaycard 0%",
      type: "credit_card",
      balance: -1200,
      account_purpose: "credit_card",
      included_in_safe_to_spend: false,
      institution: "other",
      credit_limit_minor: 500000,
      overdraft_limit_minor: 0,
    });
    expect(apiClient.put).toHaveBeenCalledWith("/accounts", {
      id: "acc-2",
      name: "Barclaycard 0%",
      type: "credit_card",
      balance: -1200,
      account_purpose: "credit_card",
      included_in_safe_to_spend: false,
      institution: "other",
      credit_limit_minor: 500000,
      overdraft_limit_minor: 0,
    });
  });

  it("sends Income/Expense type and Fixed/Variable + Essential/Discretionary defaults via CategoriesService", async () => {
    (apiClient.post as jest.Mock).mockResolvedValueOnce({ id: "cat-1" });
    await CategoriesService.create({
      name: "Council Tax",
      type: "expense",
      icon: "tags",
      default_expense_kind: "fixed",
      default_priority: "essential",
    });
    expect(apiClient.post).toHaveBeenCalledWith("/categories", {
      name: "Council Tax",
      type: "expense",
      icon: "tags",
      default_expense_kind: "fixed",
      default_priority: "essential",
    });

    (apiClient.put as jest.Mock).mockResolvedValueOnce({ id: "cat-2" });
    await CategoriesService.update({
      id: "cat-2",
      name: "Freelance Income",
      type: "income",
      icon: "tags",
      default_expense_kind: "variable",
      default_priority: "discretionary",
    });
    expect(apiClient.put).toHaveBeenCalledWith("/categories", {
      id: "cat-2",
      name: "Freelance Income",
      type: "income",
      icon: "tags",
      default_expense_kind: "variable",
      default_priority: "discretionary",
    });
  });

  it("computes Liquid Spendable vs Total Net Worth accurately excluding savings, emergency funds, and credit cards", () => {
    const accounts: AccountRecord[] = [
      {
        id: "1",
        name: "HSBC Main",
        type: "bank",
        balance: 2500,
        account_purpose: "spending",
        included_in_safe_to_spend: true,
        institution: "hsbc",
      },
      {
        id: "2",
        name: "Lloyds Joint",
        type: "bank",
        balance: 1345,
        is_joint: true,
        account_purpose: "spending",
        included_in_safe_to_spend: true,
        institution: "lloyds",
      },
      {
        id: "3",
        name: "Marcus Emergency",
        type: "savings",
        balance: 4385,
        account_purpose: "emergency_fund",
        included_in_safe_to_spend: false,
      },
      {
        id: "4",
        name: "Barclaycard",
        type: "credit_card",
        balance: -650,
        account_purpose: "credit_card",
        included_in_safe_to_spend: true, // Even if true, credit cards are never spendable cash
      },
    ];

    expect(isAccountSpendable(accounts[0])).toBe(true);
    expect(isAccountSpendable(accounts[2])).toBe(false);
    expect(isAccountSpendable(accounts[3])).toBe(false);

    const summary = summarizeAccountsPortfolio(accounts);
    expect(summary.liquidSpendable).toBe(3845);
    expect(summary.protectedBalance).toBe(3735);
    expect(summary.totalNetWorth).toBe(7580);
    expect(summary.spendableCount).toBe(2);
    expect(summary.protectedCount).toBe(2);

    expect(formatAccountPurposeLabel("emergency_fund")).toBe("Emergency Fund");
    expect(formatInstitutionLabel("revolut")).toBe("Revolut");
  });

  it("enforces <500 lines, zero emojis, zero ...radius spread, and live refresh guards across Accounts & Categories files", () => {
    const hubDir = path.resolve(__dirname, "..", "components", "money-hub");
    const files = [
      "AccountsTab.tsx",
      "AccountFormModal.tsx",
      "CategoriesTab.tsx",
      "CategoryItemModal.tsx",
    ].map((name) => path.join(hubDir, name));

    const emojiRe = /\p{Extended_Pictographic}/u;

    for (const file of files) {
      const source = fs.readFileSync(file, "utf8");
      const lineCount = source.split(/\r?\n/).length;
      expect(lineCount).toBeLessThan(500);
      expect(emojiRe.test(source)).toBe(false);
      expect(source).not.toContain("...radius");
    }

    const accountsTabSource = fs.readFileSync(files[0], "utf8");
    const categoriesTabSource = fs.readFileSync(files[2], "utf8");
    expect(accountsTabSource).toContain("useRefreshOnAiMutation");
    expect(categoriesTabSource).toContain("useRefreshOnAiMutation");
    expect(accountsTabSource).toContain("Liquid Spendable");
    expect(accountsTabSource).toContain("Total Net Worth");
    expect(accountsTabSource).toContain("Joint 50/50");
    expect(categoriesTabSource).toContain("Shared by Partner");
  });
});
