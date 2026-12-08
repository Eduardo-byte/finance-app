import * as fs from "fs";
import * as path from "path";
import apiClient from "../services/core/apiClient";
import {
  ImportsService,
  StatementImportRowRecord,
  StatementReconciliationSummary,
} from "../services/imports/imports";
import {
  filterImportRows,
  formatConfidencePercent,
  formatInstitutionName,
  getRowStatusLabel,
  getSuggestedTypeLabel,
  inferFileFormatFromName,
  inferInstitutionFromAccount,
  recomputeReconciliationCounts,
  validateParseRequest,
} from "../utils/statementImportFormatting";

jest.mock("../services/core/apiClient", () => ({
  __esModule: true,
  default: {
    get: jest.fn(),
    post: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  },
}));

describe("Phase 11, Milestone 11.4 — UK Bank Statement Import & Reconciliation UI", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("wires ImportsService list, parse, getById, updateRow (PATCH), confirm, and delete routes", async () => {
    (apiClient.get as jest.Mock).mockResolvedValueOnce([]);
    await ImportsService.list();
    expect(apiClient.get).toHaveBeenCalledWith("/imports");

    (apiClient.get as jest.Mock).mockResolvedValueOnce([]);
    await ImportsService.list("acc-chase");
    expect(apiClient.get).toHaveBeenCalledWith("/imports?account_id=acc-chase");

    (apiClient.post as jest.Mock).mockResolvedValueOnce({ import: { id: "imp-1" } });
    await ImportsService.parse({
      account_id: "acc-chase",
      institution: "chase",
      file_name: "chase-aug.csv",
      file_format: "csv",
      csv_text: "Date,Description,Amount",
    });
    expect(apiClient.post).toHaveBeenCalledWith("/imports/parse", {
      account_id: "acc-chase",
      institution: "chase",
      file_name: "chase-aug.csv",
      file_format: "csv",
      csv_text: "Date,Description,Amount",
    });

    (apiClient.get as jest.Mock).mockResolvedValueOnce({ import: { id: "imp-1" } });
    await ImportsService.getById("imp-1");
    expect(apiClient.get).toHaveBeenCalledWith("/imports/imp-1");

    (apiClient.patch as jest.Mock).mockResolvedValueOnce({ id: "row-1" });
    await ImportsService.updateRow("imp-1", "row-1", {
      merchant_normalized: "Tesco Express",
      suggested_type: "expense",
      suggested_category_id: "cat-groceries",
      row_status: "ready",
    });
    expect(apiClient.patch).toHaveBeenCalledWith("/imports/imp-1/rows/row-1", {
      merchant_normalized: "Tesco Express",
      suggested_type: "expense",
      suggested_category_id: "cat-groceries",
      row_status: "ready",
    });

    (apiClient.post as jest.Mock).mockResolvedValueOnce({ committedCount: 3 });
    await ImportsService.confirm("imp-1", {
      default_scope: "shared",
      skip_review_required: true,
    });
    expect(apiClient.post).toHaveBeenCalledWith("/imports/imp-1/confirm", {
      default_scope: "shared",
      skip_review_required: true,
    });

    (apiClient.delete as jest.Mock).mockResolvedValueOnce({ success: true });
    await ImportsService.delete("imp-1");
    expect(apiClient.delete).toHaveBeenCalledWith("/imports/imp-1");
  });

  it("infers UK bank format and file type cleanly", () => {
    expect(inferInstitutionFromAccount("hsbc")).toBe("hsbc");
    expect(inferInstitutionFromAccount("Chase")).toBe("chase");
    expect(inferInstitutionFromAccount("revolut")).toBe("revolut");
    expect(inferInstitutionFromAccount("lloyds")).toBe("auto");

    expect(inferFileFormatFromName("statement.PDF", null)).toBe("pdf");
    expect(inferFileFormatFromName("download", "application/pdf")).toBe("pdf");
    expect(inferFileFormatFromName("hsbc-dec.csv", "text/csv")).toBe("csv");

    expect(formatInstitutionName("hsbc")).toBe("HSBC UK");
    expect(formatInstitutionName("chase")).toBe("Chase UK");
    expect(formatInstitutionName("revolut")).toBe("Revolut UK");
    expect(getRowStatusLabel("review_required")).toBe("Review Required");
    expect(getSuggestedTypeLabel("debt_payment")).toBe("Debt Payment");
    expect(formatConfidencePercent(55)).toBe(55);
    expect(formatConfidencePercent(0.92)).toBe(92);
    expect(formatConfidencePercent(120)).toBe(100);
    expect(formatConfidencePercent(null)).toBe(0);
  });

  it("filters rows by status and recomputes reconciliation summary counts after manual edits", () => {
    const rows: StatementImportRowRecord[] = [
      {
        id: "r-1",
        import_id: "imp-1",
        row_index: 0,
        tx_date: "2026-12-01",
        raw_description: "TESCO STORES",
        merchant_normalized: "Tesco",
        amount_minor: -4250,
        balance_after_minor: 145750,
        suggested_type: "expense",
        suggested_category_id: "cat-groc",
        suggested_transfer_account_id: null,
        suggested_debt_id: null,
        confidence_score: 0.92,
        row_status: "ready",
        fingerprint: "fp-1",
        committed_transaction_id: null,
      },
      {
        id: "r-2",
        import_id: "imp-1",
        row_index: 1,
        tx_date: "2026-12-02",
        raw_description: "UNKNOWN TRANSFER",
        merchant_normalized: "Unknown Transfer",
        amount_minor: -20000,
        balance_after_minor: 125750,
        suggested_type: "transfer",
        suggested_category_id: null,
        suggested_transfer_account_id: "acc-savings",
        suggested_debt_id: null,
        confidence_score: 0.48,
        row_status: "review_required",
        fingerprint: "fp-2",
        committed_transaction_id: null,
      },
      {
        id: "r-3",
        import_id: "imp-1",
        row_index: 2,
        tx_date: "2026-12-03",
        raw_description: "BARCLAYCARD PAYMENT",
        merchant_normalized: "Barclaycard",
        amount_minor: -18500,
        balance_after_minor: 107250,
        suggested_type: "debt_payment",
        suggested_category_id: null,
        suggested_transfer_account_id: null,
        suggested_debt_id: "debt-1",
        confidence_score: 0.95,
        row_status: "duplicate",
        fingerprint: "fp-3",
        committed_transaction_id: null,
      },
    ];

    expect(filterImportRows(rows, "all")).toHaveLength(3);
    expect(filterImportRows(rows, "review_required").map((r) => r.id)).toEqual([
      "r-2",
    ]);
    expect(filterImportRows(rows, "duplicate").map((r) => r.id)).toEqual([
      "r-3",
    ]);

    const baseSummary: StatementReconciliationSummary = {
      status: "reconciled",
      openingBalanceMinor: 150000,
      openingBalance: 1500,
      closingBalanceMinor: 107250,
      closingBalance: 1072.5,
      netRowsSumMinor: -42750,
      netRowsSum: -427.5,
      expectedClosingBalanceMinor: 107250,
      expectedClosingBalance: 1072.5,
      reconciledBalanceDiffMinor: 0,
      reconciledBalanceDiff: 0,
      totalRows: 3,
      readyCount: 1,
      reviewRequiredCount: 1,
      duplicateCount: 1,
      transferCount: 1,
      debtPaymentCount: 1,
      refundCount: 0,
      incomeCount: 0,
      expenseCount: 1,
    };

    const editedRows = rows.map((row) =>
      row.id === "r-2" ? { ...row, row_status: "ready" as const } : row,
    );
    const updatedSummary = recomputeReconciliationCounts(baseSummary, editedRows);
    expect(updatedSummary.readyCount).toBe(2);
    expect(updatedSummary.reviewRequiredCount).toBe(0);
    expect(updatedSummary.transferCount).toBe(1);
    expect(updatedSummary.debtPaymentCount).toBe(1);
  });

  it("validates file upload and CSV paste requests cleanly, rejecting empty inputs", () => {
    expect(
      validateParseRequest({
        accountId: "",
        institution: "chase",
        uploadMode: "paste",
        pickedFileName: null,
        pickedFileFormat: "csv",
        pickedFileBase64: null,
        pastedCsvText: "Date,Amount",
      }).error,
    ).toContain("Select the account");

    expect(
      validateParseRequest({
        accountId: "acc-1",
        institution: "hsbc",
        uploadMode: "file",
        pickedFileName: null,
        pickedFileFormat: "csv",
        pickedFileBase64: null,
        pastedCsvText: "",
      }).error,
    ).toContain("Choose a CSV or PDF");

    expect(
      validateParseRequest({
        accountId: "acc-1",
        institution: "revolut",
        uploadMode: "paste",
        pickedFileName: null,
        pickedFileFormat: "csv",
        pickedFileBase64: null,
        pastedCsvText: "   ",
      }).error,
    ).toContain("Paste your bank statement CSV");

    const fileResult = validateParseRequest({
      accountId: "acc-1",
      institution: "hsbc",
      uploadMode: "file",
      pickedFileName: "hsbc-nov.pdf",
      pickedFileFormat: "pdf",
      pickedFileBase64: "JVBERi0xLjQ=",
      pastedCsvText: "",
    });
    expect(fileResult.error).toBeUndefined();
    expect(fileResult.payload).toEqual({
      account_id: "acc-1",
      institution: "hsbc",
      file_name: "hsbc-nov.pdf",
      file_format: "pdf",
      file_content_base64: "JVBERi0xLjQ=",
    });

    const pasteResult = validateParseRequest({
      accountId: "acc-1",
      institution: "chase",
      uploadMode: "paste",
      pickedFileName: null,
      pickedFileFormat: "csv",
      pickedFileBase64: null,
      pastedCsvText: "Date,Transaction Description,Amount (GBP)\n2026-12-01,Tesco,-12.50",
    });
    expect(pasteResult.error).toBeUndefined();
    expect(pasteResult.payload?.file_format).toBe("csv");
    expect(pasteResult.payload?.csv_text).toContain("Tesco");
  });

  it("enforces <500 line cap, zero emojis, zero supabase.from(), and wires entry points in Transactions & Accounts", () => {
    const emojiRe = /\p{Extended_Pictographic}/u;
    const filesToAudit = [
      path.resolve(__dirname, "..", "components", "imports", "StatementImportModal.tsx"),
      path.resolve(__dirname, "..", "components", "imports", "StatementUploadStep.tsx"),
      path.resolve(__dirname, "..", "components", "imports", "ReconciliationBanner.tsx"),
      path.resolve(__dirname, "..", "components", "imports", "ImportRowEditorCard.tsx"),
      path.resolve(__dirname, "..", "hooks", "useStatementImport.ts"),
      path.resolve(__dirname, "..", "screens", "transactions", "TransactionsScreen.tsx"),
      path.resolve(__dirname, "..", "components", "money-hub", "AccountsTab.tsx"),
    ];

    for (const file of filesToAudit) {
      const source = fs.readFileSync(file, "utf8");
      const lineCount = source.split(/\r?\n/).length;
      if (file.endsWith(".tsx")) {
        expect(lineCount).toBeLessThan(500);
      }
      expect(emojiRe.test(source)).toBe(false);
      expect(source).not.toContain("supabase.from(");
    }

    const txSource = fs.readFileSync(
      path.resolve(__dirname, "..", "screens", "transactions", "TransactionsScreen.tsx"),
      "utf8",
    );
    const accSource = fs.readFileSync(
      path.resolve(__dirname, "..", "components", "money-hub", "AccountsTab.tsx"),
      "utf8",
    );
    expect(txSource).toContain("StatementImportModal");
    expect(accSource).toContain("StatementImportModal");
  });
});
