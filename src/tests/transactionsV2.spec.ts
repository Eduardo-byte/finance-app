import * as fs from "fs";
import * as path from "path";
import apiClient from "../services/core/apiClient";
import {
  TransactionRecord,
  TransactionsService,
} from "../services/transactions/transactions";
import {
  TransactionFormValues,
  calculateMonthlySummary,
  filterTransactions,
  formatLocalYmd,
  groupTransactionsByDate,
  parseYmdToLocalDate,
  resolveTransactionScope,
  validateAndBuildTransactionPayload,
} from "../utils/transactionFormatting";

jest.mock("../services/core/apiClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    delete: jest.fn(),
  },
}));

const BASE_FORM_VALUES: TransactionFormValues = {
  type: "expense",
  amountText: "45.50",
  note: "Tesco weekly shop",
  date: new Date(2026, 5, 14, 0, 30, 0),
  accountId: "acc-hsbc",
  transferToAccountId: "acc-savings",
  categoryId: "cat-groceries",
  expenseNature: "recurring",
  scope: "shared",
  status: "posted",
  responsibilityType: "personal",
  payerRole: "me",
  allocationMode: "mine",
  customMyShareText: "",
  currentUserId: "user-eduardo",
  partnerId: "user-monica",
  includeSplitFields: true,
};

describe("Phase 11, Milestone 11.3 — Modular Transactions, Splits, Transfers & Refunds", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("wires TransactionsService CRUD endpoints with typed payloads", async () => {
    (apiClient.get as jest.Mock).mockResolvedValueOnce([]);
    await TransactionsService.getAll({ month: "12", year: "2026" });
    expect(apiClient.get).toHaveBeenCalledWith(
      "/transactions?month=12&year=2026",
    );

    (apiClient.post as jest.Mock).mockResolvedValueOnce({ id: "tx-1" });
    await TransactionsService.create({
      account_id: "acc-hsbc",
      transfer_to_account_id: "acc-savings",
      amount: 250,
      type: "transfer",
      date: "2026-12-08",
      scope: "household",
      status: "posted",
    });
    expect(apiClient.post).toHaveBeenCalledWith("/transactions", {
      account_id: "acc-hsbc",
      transfer_to_account_id: "acc-savings",
      amount: 250,
      type: "transfer",
      date: "2026-12-08",
      scope: "household",
      status: "posted",
    });

    (apiClient.put as jest.Mock).mockResolvedValueOnce({ id: "tx-1" });
    await TransactionsService.update({
      id: "tx-1",
      account_id: "acc-hsbc",
      amount: 60,
      type: "expense",
      date: "2026-12-08",
      responsibility_type: "agreed_responsibility",
      scope: "household",
    });
    expect(apiClient.put).toHaveBeenCalledWith("/transactions", {
      id: "tx-1",
      account_id: "acc-hsbc",
      amount: 60,
      type: "expense",
      date: "2026-12-08",
      responsibility_type: "agreed_responsibility",
      scope: "household",
    });

    (apiClient.delete as jest.Mock).mockResolvedValueOnce({ success: true });
    await TransactionsService.delete({ id: "tx-1" });
    expect(apiClient.delete).toHaveBeenCalledWith("/transactions?id=tx-1");
  });

  it("formats and parses local YYYY-MM-DD dates without BST -1 day shifts", () => {
    const midnightBst = new Date(2026, 6, 1, 0, 15, 0);
    expect(formatLocalYmd(midnightBst)).toBe("2026-07-01");

    const parsed = parseYmdToLocalDate("2026-07-01");
    expect(formatLocalYmd(parsed)).toBe("2026-07-01");
  });

  it("enforces Rule F5 by excluding transfers and netting refunds in monthly summaries", () => {
    const records: TransactionRecord[] = [
      {
        id: "t-income",
        account_id: "acc-1",
        amount: 3200,
        type: "income",
        date: "2026-12-01",
      },
      {
        id: "t-expense",
        account_id: "acc-1",
        amount: 420.5,
        type: "expense",
        date: "2026-12-02",
      },
      {
        id: "t-refund",
        account_id: "acc-1",
        amount: 20.5,
        type: "refund",
        date: "2026-12-03",
      },
      {
        id: "t-transfer",
        account_id: "acc-1",
        transfer_to_account_id: "acc-2",
        amount: 1000,
        type: "transfer",
        date: "2026-12-04",
      },
    ];

    const summary = calculateMonthlySummary(records);
    expect(summary.income).toBe(3200);
    expect(summary.expenses).toBe(400);
    expect(summary.netBalance).toBe(2800);
    expect(summary.transferCount).toBe(1);
    expect(summary.refundTotal).toBe(20.5);

    const excessRefund = calculateMonthlySummary([
      {
        id: "t-refund-only",
        account_id: "acc-1",
        amount: 75,
        type: "refund",
        date: "2026-12-05",
      },
    ]);
    expect(excessRefund.expenses).toBe(0);
    expect(excessRefund.netBalance).toBe(0);
  });

  it("filters and groups ledger rows across types, statuses, scopes, and search text", () => {
    const records: TransactionRecord[] = [
      {
        id: "tx-exp",
        account_id: "acc-1",
        amount: 55,
        type: "expense",
        date: "2026-12-08",
        note: "Council Tax",
        scope: "household",
        responsibility_type: "agreed_responsibility",
        status: "pending",
        accounts: { name: "HSBC Main" },
      },
      {
        id: "tx-trf",
        account_id: "acc-1",
        transfer_to_account_id: "acc-2",
        amount: 300,
        type: "transfer",
        date: "2026-12-07",
        note: "Holiday top-up",
        scope: "shared",
        accounts: { name: "HSBC Main" },
        transfer_to_account: { name: "Chase Savings" },
      },
      {
        id: "tx-priv",
        account_id: "acc-1",
        amount: 18,
        type: "refund",
        date: "2026-12-05",
        note: "Book return",
        is_hidden: true,
        scope: "private",
        accounts: { name: "Revolut" },
      },
    ];

    expect(filterTransactions(records, "", "Transfers").map((r) => r.id)).toEqual([
      "tx-trf",
    ]);
    expect(filterTransactions(records, "", "Refunds").map((r) => r.id)).toEqual([
      "tx-priv",
    ]);
    expect(filterTransactions(records, "", "Pending").map((r) => r.id)).toEqual([
      "tx-exp",
    ]);
    expect(filterTransactions(records, "", "Household").map((r) => r.id)).toEqual([
      "tx-exp",
    ]);
    expect(filterTransactions(records, "", "Private").map((r) => r.id)).toEqual([
      "tx-priv",
    ]);
    expect(
      filterTransactions(records, "chase savings", "All").map((r) => r.id),
    ).toEqual(["tx-trf"]);
    expect(
      filterTransactions(records, "agreed", "All").map((r) => r.id),
    ).toEqual(["tx-exp"]);

    const groups = groupTransactionsByDate(records, new Date(2026, 11, 8, 15, 0));
    expect(groups.map((group) => group.label)).toEqual([
      "Today",
      "Yesterday",
      "Saturday 5 December",
    ]);
    expect(resolveTransactionScope(records[2])).toBe("private");
  });

  it("builds valid payloads for transfers, agreed responsibilities, and custom penny-exact splits", () => {
    const transferResult = validateAndBuildTransactionPayload({
      ...BASE_FORM_VALUES,
      type: "transfer",
      amountText: "250.00",
      accountId: "acc-hsbc",
      transferToAccountId: "acc-savings",
    });
    expect(transferResult.error).toBeUndefined();
    expect(transferResult.payload).toMatchObject({
      type: "transfer",
      amount: 250,
      account_id: "acc-hsbc",
      transfer_to_account_id: "acc-savings",
      category_id: null,
      expense_nature: null,
    });

    const customSplitResult = validateAndBuildTransactionPayload({
      ...BASE_FORM_VALUES,
      amountText: "100.00",
      responsibilityType: "reimbursable_split",
      payerRole: "joint",
      allocationMode: "custom",
      customMyShareText: "37.50",
    });
    expect(customSplitResult.error).toBeUndefined();
    expect(customSplitResult.payload).toMatchObject({
      responsibility_type: "reimbursable_split",
      paid_by_id: null,
      allocation_mode: "custom",
      allocations: [
        { user_id: "user-eduardo", amount_minor: 3750 },
        { user_id: "user-monica", amount_minor: 6250 },
      ],
    });

    const unchangedEditResult = validateAndBuildTransactionPayload({
      ...BASE_FORM_VALUES,
      id: "tx-existing",
      includeSplitFields: false,
      responsibilityType: "agreed_responsibility",
      scope: "household",
    });
    expect(unchangedEditResult.error).toBeUndefined();
    expect(unchangedEditResult.payload?.allocation_mode).toBeUndefined();
    expect(unchangedEditResult.payload?.responsibility_type).toBe(
      "agreed_responsibility",
    );
  });

  it("rejects zero/negative amounts, same-account transfers, invalid custom splits, and private splits", () => {
    expect(
      validateAndBuildTransactionPayload({
        ...BASE_FORM_VALUES,
        amountText: "0",
      }).error,
    ).toContain("£0.01");

    expect(
      validateAndBuildTransactionPayload({
        ...BASE_FORM_VALUES,
        amountText: "-12.50",
      }).error,
    ).toContain("£0.01");

    expect(
      validateAndBuildTransactionPayload({
        ...BASE_FORM_VALUES,
        type: "transfer",
        accountId: "acc-hsbc",
        transferToAccountId: "acc-hsbc",
      }).error,
    ).toContain("two different accounts");

    expect(
      validateAndBuildTransactionPayload({
        ...BASE_FORM_VALUES,
        scope: "private",
        allocationMode: "equal_split",
      }).error,
    ).toContain("Private transactions cannot be split");

    expect(
      validateAndBuildTransactionPayload({
        ...BASE_FORM_VALUES,
        amountText: "50.00",
        allocationMode: "custom",
        customMyShareText: "60.00",
      }).error,
    ).toContain("between £0.00 and the total");

    expect(
      validateAndBuildTransactionPayload({
        ...BASE_FORM_VALUES,
        partnerId: null,
        allocationMode: "equal_split",
      }).error,
    ).toContain("Link a partner");
  });

  it("enforces <500 line cap, zero emojis, zero supabase.from(), zero $ currency, and async-account safety", () => {
    const emojiRe = /\p{Extended_Pictographic}/u;
    const filesToAudit = [
      path.resolve(__dirname, "..", "screens", "transactions", "TransactionsScreen.tsx"),
      path.resolve(__dirname, "..", "components", "transactions", "TransactionForm.tsx"),
      path.resolve(__dirname, "..", "components", "transactions", "CoupleSplitSelector.tsx"),
      path.resolve(__dirname, "..", "components", "transactions", "TransferFields.tsx"),
      path.resolve(__dirname, "..", "components", "transactions", "AccountCategoryPickers.tsx"),
      path.resolve(__dirname, "..", "components", "transactions", "TransactionFilterBar.tsx"),
      path.resolve(__dirname, "..", "components", "transactions", "TransactionRowItem.tsx"),
      path.resolve(__dirname, "..", "hooks", "useTransactionForm.ts"),
      path.resolve(__dirname, "..", "hooks", "useTransactionsLedger.ts"),
    ];

    for (const file of filesToAudit) {
      const source = fs.readFileSync(file, "utf8");
      const lineCount = source.split(/\r?\n/).length;
      if (file.endsWith(".tsx")) {
        expect(lineCount).toBeLessThan(500);
      }
      expect(emojiRe.test(source)).toBe(false);
      expect(source).not.toContain("supabase.from(");
      expect(source).not.toMatch(/\(\$\{|\$0\.00/);
    }

    const hookSource = fs.readFileSync(
      path.resolve(__dirname, "..", "hooks", "useTransactionForm.ts"),
      "utf8",
    );
    expect(hookSource).not.toContain("[initialData, isVisible, accounts]");

    const screenSource = fs.readFileSync(
      path.resolve(__dirname, "..", "screens", "transactions", "TransactionsScreen.tsx"),
      "utf8",
    );
    expect(screenSource).toContain("useRefreshOnAiMutation");
    expect(screenSource).toContain("withSafeArea={false}");
    expect(screenSource).toContain("paddingTop: 0");

    const formSource = fs.readFileSync(
      path.resolve(__dirname, "..", "components", "transactions", "TransactionForm.tsx"),
      "utf8",
    );
    expect(formSource).toContain("scrollViewRef.current?.scrollTo");
  });
});
