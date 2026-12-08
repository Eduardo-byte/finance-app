import * as fs from "fs";
import * as path from "path";
import apiClient from "../services/core/apiClient";
import { DebtRecord, DebtsService } from "../services/debts/debts";
import {
  defaultStructureForDebtType,
  formatAprPercent,
  getDebtStatusLabel,
  getDebtTypeLabel,
  getPromoBadgeTone,
  getPromoCountdownLabel,
  groupDebtsByStructure,
  isValidYmdDate,
  parseOptionalMoneyInput,
  validateAndBuildDebtPayload,
} from "../utils/debtFormatting";

jest.mock("../services/core/apiClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

describe("Phase 11, Milestone 11.2 — Debt Management & 0% Balance Transfer Simulator UI", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("wires DebtsService CRUD, summary, payment recording, mark-paid, and 0% balance transfer simulation endpoints", async () => {
    (apiClient.get as jest.Mock).mockResolvedValueOnce([]);
    await DebtsService.getAll({ view: "household", status: "active" });
    expect(apiClient.get).toHaveBeenCalledWith(
      "/debts?view=household&status=active",
    );

    (apiClient.get as jest.Mock).mockResolvedValueOnce({});
    await DebtsService.getSummary("personal");
    expect(apiClient.get).toHaveBeenCalledWith("/debts/summary?view=personal");

    (apiClient.get as jest.Mock).mockResolvedValueOnce({});
    await DebtsService.getById("debt-1");
    expect(apiClient.get).toHaveBeenCalledWith("/debts/debt-1");

    (apiClient.post as jest.Mock).mockResolvedValueOnce({ id: "debt-1" });
    await DebtsService.create({
      creditor: "Barclaycard 0% Promo",
      debt_type: "credit_card",
      outstanding_balance: 1850,
    });
    expect(apiClient.post).toHaveBeenCalledWith("/debts", {
      creditor: "Barclaycard 0% Promo",
      debt_type: "credit_card",
      outstanding_balance: 1850,
    });

    (apiClient.put as jest.Mock).mockResolvedValueOnce({ id: "debt-1" });
    await DebtsService.update("debt-1", { agreed_monthly_payment: 200 });
    expect(apiClient.put).toHaveBeenCalledWith("/debts/debt-1", {
      agreed_monthly_payment: 200,
    });

    (apiClient.post as jest.Mock).mockResolvedValueOnce({});
    await DebtsService.recordPayment("debt-1", {
      amount: 150,
      payment_kind: "overpayment",
      payment_date: "2026-12-08",
    });
    expect(apiClient.post).toHaveBeenCalledWith("/debts/debt-1/payments", {
      amount: 150,
      payment_kind: "overpayment",
      payment_date: "2026-12-08",
    });

    (apiClient.post as jest.Mock).mockResolvedValueOnce({});
    await DebtsService.markPaidOff("debt-1", {
      payment_date: "2026-12-08",
      record_final_payment: false,
    });
    expect(apiClient.post).toHaveBeenCalledWith("/debts/debt-1/mark-paid", {
      payment_date: "2026-12-08",
      record_final_payment: false,
    });

    (apiClient.post as jest.Mock).mockResolvedValueOnce({
      mutatedRealData: false,
      unconfirmedAssumptions: ["Credit approval is not guaranteed."],
    });
    await DebtsService.simulateBalanceTransfer({
      debt_id: "debt-1",
      transfer_fee_percent: 2.9,
      new_promo_months: 18,
    });
    expect(apiClient.post).toHaveBeenCalledWith(
      "/debts/simulate-balance-transfer",
      {
        debt_id: "debt-1",
        transfer_fee_percent: 2.9,
        new_promo_months: 18,
      },
    );

    (apiClient.delete as jest.Mock).mockResolvedValueOnce({ success: true });
    await DebtsService.delete("debt-1");
    expect(apiClient.delete).toHaveBeenCalledWith("/debts/debt-1");
  });

  it("formats debt labels, promo warnings, structures, dates, and money inputs deterministically", () => {
    expect(getDebtTypeLabel("credit_card")).toBe("Credit Card");
    expect(getDebtTypeLabel("interest_free_instalment")).toBe("0% Instalment");
    expect(getDebtStatusLabel("paid_off")).toBe("Paid Off");
    expect(defaultStructureForDebtType("credit_card")).toBe("revolving");
    expect(defaultStructureForDebtType("overdraft")).toBe("revolving");
    expect(defaultStructureForDebtType("personal_loan")).toBe("fixed_term");
    expect(formatAprPercent(24.9)).toBe("24.9% APR");
    expect(formatAprPercent(null)).toBe("0.0%");

    expect(getPromoCountdownLabel(14, true)).toBe("14 days left at promo rate");
    expect(getPromoCountdownLabel(0, true)).toBe("Promo expires today");
    expect(getPromoCountdownLabel(14, false)).toBeNull();

    expect(getPromoBadgeTone("30d", false)).toBe("danger");
    expect(getPromoBadgeTone("30d", true)).toBe("warning");
    expect(getPromoBadgeTone("90d", false)).toBe("warning");
    expect(getPromoBadgeTone(null, true)).toBe("info");

    expect(isValidYmdDate("2026-12-08")).toBe(true);
    expect(isValidYmdDate("2026-02-30")).toBe(false);
    expect(isValidYmdDate("08/12/2026")).toBe(false);

    expect(parseOptionalMoneyInput("£1,250.50")).toBe(1250.5);
    expect(parseOptionalMoneyInput("")).toBeNull();
    expect(Number.isNaN(parseOptionalMoneyInput("abc"))).toBe(true);
  });

  it("groups debts cleanly into Revolving Credit vs Fixed-Term & Instalments", () => {
    const sampleDebts = [
      { id: "d1", repayment_structure: "revolving" },
      { id: "d2", repayment_structure: "fixed_term" },
      { id: "d3", repayment_structure: "revolving" },
    ] as unknown as DebtRecord[];

    const grouped = groupDebtsByStructure(sampleDebts);
    expect(grouped.revolving.map((d) => d.id)).toEqual(["d1", "d3"]);
    expect(grouped.fixedTerm.map((d) => d.id)).toEqual(["d2"]);
  });

  it("validates debt form inputs cleanly and rejects invalid creditor, balance, date, or payment day", () => {
    const baseValues = {
      creditor: "Barclaycard 0% Promo",
      debtType: "credit_card" as const,
      structure: "revolving" as const,
      ownerScope: "personal" as const,
      outstandingText: "1850.00",
      originalText: "2000",
      creditLimitText: "4000",
      aprText: "24.9",
      promoAprText: "0",
      promoExpiryDate: "2027-06-30",
      minPaymentText: "45",
      agreedPaymentText: "150",
      paymentDayText: "15",
      completionDate: "",
      linkedAccountId: "",
      notes: "0% offer",
    };

    const ok = validateAndBuildDebtPayload(baseValues);
    expect(ok.error).toBeUndefined();
    expect(ok.payload?.outstanding_balance).toBe(1850);
    expect(ok.payload?.promo_expiry_date).toBe("2027-06-30");

    expect(
      validateAndBuildDebtPayload({ ...baseValues, creditor: "   " }).error,
    ).toMatch(/creditor/i);
    expect(
      validateAndBuildDebtPayload({ ...baseValues, outstandingText: "-50" })
        .error,
    ).toMatch(/balance/i);
    expect(
      validateAndBuildDebtPayload({
        ...baseValues,
        promoExpiryDate: "30/06/2027",
      }).error,
    ).toMatch(/YYYY-MM-DD/);
    expect(
      validateAndBuildDebtPayload({ ...baseValues, paymentDayText: "35" })
        .error,
    ).toMatch(/1 to 31/);
  });

  it("enforces <500 lines, zero emojis, zero direct supabase.from(), and AI refresh wiring across all Milestone 11.2 files", () => {
    const tsxFiles = [
      path.resolve(__dirname, "..", "screens", "money-hub", "MoneyHubScreen.tsx"),
      path.resolve(__dirname, "..", "components", "money-hub", "DebtsTab.tsx"),
      path.resolve(
        __dirname,
        "..",
        "components",
        "money-hub",
        "DebtPortfolioSummaryCard.tsx",
      ),
      path.resolve(__dirname, "..", "components", "money-hub", "DebtCardItem.tsx"),
      path.resolve(__dirname, "..", "components", "money-hub", "DebtFormModal.tsx"),
      path.resolve(
        __dirname,
        "..",
        "components",
        "money-hub",
        "DebtPaymentModal.tsx",
      ),
      path.resolve(
        __dirname,
        "..",
        "components",
        "money-hub",
        "BalanceTransferModal.tsx",
      ),
      path.resolve(
        __dirname,
        "..",
        "components",
        "money-hub",
        "BalanceTransferResultsCard.tsx",
      ),
    ];

    const emojiRe = /\p{Extended_Pictographic}/u;
    for (const file of tsxFiles) {
      const source = fs.readFileSync(file, "utf8");
      const lines = source.split(/\r?\n/).length;
      expect(lines).toBeLessThan(500);
      expect(emojiRe.test(source)).toBe(false);
      expect(source).not.toContain("supabase.from(");
    }

    const hookSource = fs.readFileSync(
      path.resolve(__dirname, "..", "hooks", "useDebtsHub.ts"),
      "utf8",
    );
    expect(hookSource).toContain("useRefreshOnAiMutation");
    expect(hookSource).not.toContain("supabase.from(");

    const serviceSource = fs.readFileSync(
      path.resolve(__dirname, "..", "services", "debts", "debts.ts"),
      "utf8",
    );
    expect(serviceSource).not.toContain("supabase.from(");
  });
});
