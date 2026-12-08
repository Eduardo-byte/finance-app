import { ChipOption } from "../components/ui/ChipOptionGroup";
import {
  ImportScope,
  ParseStatementPayload,
  StatementFileFormat,
  StatementImportRowRecord,
  StatementImportRowStatus,
  StatementInstitution,
  StatementReconciliationSummary,
  SuggestedImportTransactionType,
} from "../services/imports/imports";

export type ImportRowFilter =
  | "all"
  | "review_required"
  | "ready"
  | "duplicate"
  | "skipped";

export const INSTITUTION_OPTIONS: ChipOption<StatementInstitution>[] = [
  { value: "auto", label: "Auto-Detect" },
  { value: "hsbc", label: "HSBC UK" },
  { value: "chase", label: "Chase UK" },
  { value: "revolut", label: "Revolut UK" },
  { value: "generic_csv", label: "Other Bank" },
];

export const IMPORT_ROW_TYPE_OPTIONS: ChipOption<SuggestedImportTransactionType>[] =
  [
    { value: "expense", label: "Expense" },
    { value: "income", label: "Income" },
    { value: "refund", label: "Refund" },
    { value: "transfer", label: "Transfer" },
    { value: "debt_payment", label: "Debt Payment" },
  ];

export const IMPORT_SCOPE_OPTIONS: ChipOption<ImportScope>[] = [
  { value: "shared", label: "Shared" },
  { value: "household", label: "Household" },
  { value: "private", label: "Private" },
];

export const IMPORT_ROW_FILTER_OPTIONS: {
  value: ImportRowFilter;
  label: string;
}[] = [
  { value: "all", label: "All" },
  { value: "review_required", label: "Needs Review" },
  { value: "ready", label: "Ready" },
  { value: "duplicate", label: "Duplicates" },
  { value: "skipped", label: "Skipped" },
];

export function formatInstitutionName(
  institution?: string | null,
): string {
  switch ((institution || "").toLowerCase()) {
    case "hsbc":
      return "HSBC UK";
    case "chase":
      return "Chase UK";
    case "revolut":
      return "Revolut UK";
    case "generic_csv":
      return "Other UK Bank";
    default:
      return "UK Bank Statement";
  }
}

export function inferInstitutionFromAccount(
  accountInstitution?: string | null,
): StatementInstitution {
  const normalized = (accountInstitution || "").trim().toLowerCase();
  if (
    normalized === "hsbc" ||
    normalized === "chase" ||
    normalized === "revolut"
  ) {
    return normalized;
  }
  return "auto";
}

export function inferFileFormatFromName(
  fileName?: string | null,
  mimeType?: string | null,
): StatementFileFormat {
  const lowerName = (fileName || "").trim().toLowerCase();
  const lowerMime = (mimeType || "").trim().toLowerCase();
  if (lowerName.endsWith(".pdf") || lowerMime.includes("pdf")) {
    return "pdf";
  }
  return "csv";
}

export function getSuggestedTypeLabel(
  suggestedType: SuggestedImportTransactionType,
): string {
  switch (suggestedType) {
    case "expense":
      return "Expense";
    case "income":
      return "Income";
    case "refund":
      return "Refund";
    case "transfer":
      return "Transfer";
    case "debt_payment":
      return "Debt Payment";
    default:
      return "Expense";
  }
}

export function formatConfidencePercent(score?: number | null): number {
  const numeric = Number(score);
  if (!Number.isFinite(numeric) || numeric <= 0) return 0;
  const scaled = numeric <= 1 ? Math.round(numeric * 100) : Math.round(numeric);
  return Math.max(0, Math.min(100, scaled));
}

export function getRowStatusLabel(status: StatementImportRowStatus): string {
  switch (status) {
    case "ready":
      return "Ready";
    case "review_required":
      return "Review Required";
    case "duplicate":
      return "Duplicate";
    case "skipped":
      return "Skipped";
    case "committed":
      return "Committed";
    default:
      return status;
  }
}

export function filterImportRows(
  rows: StatementImportRowRecord[],
  filter: ImportRowFilter,
): StatementImportRowRecord[] {
  if (filter === "all") return rows;
  return rows.filter((row) => row.row_status === filter);
}

export function recomputeReconciliationCounts(
  reconciliation: StatementReconciliationSummary,
  rows: StatementImportRowRecord[],
): StatementReconciliationSummary {
  return {
    ...reconciliation,
    totalRows: rows.length,
    readyCount: rows.filter((row) => row.row_status === "ready").length,
    reviewRequiredCount: rows.filter(
      (row) => row.row_status === "review_required",
    ).length,
    duplicateCount: rows.filter((row) => row.row_status === "duplicate").length,
    transferCount: rows.filter((row) => row.suggested_type === "transfer")
      .length,
    debtPaymentCount: rows.filter(
      (row) => row.suggested_type === "debt_payment",
    ).length,
    refundCount: rows.filter((row) => row.suggested_type === "refund").length,
    incomeCount: rows.filter((row) => row.suggested_type === "income").length,
    expenseCount: rows.filter((row) => row.suggested_type === "expense").length,
  };
}

export interface ValidateParseInput {
  accountId: string;
  institution: StatementInstitution;
  uploadMode: "file" | "paste";
  pickedFileName: string | null;
  pickedFileFormat: StatementFileFormat;
  pickedFileBase64: string | null;
  pastedCsvText: string;
}

export function validateParseRequest(
  input: ValidateParseInput,
): { payload?: ParseStatementPayload; error?: string } {
  const accountId = input.accountId.trim();
  if (!accountId) {
    return { error: "Select the account this bank statement belongs to." };
  }

  if (input.uploadMode === "file") {
    if (!input.pickedFileBase64 || !input.pickedFileBase64.trim()) {
      return {
        error: "Choose a CSV or PDF bank statement file before continuing.",
      };
    }
    return {
      payload: {
        account_id: accountId,
        institution: input.institution,
        file_name: input.pickedFileName || `statement.${input.pickedFileFormat}`,
        file_format: input.pickedFileFormat,
        file_content_base64: input.pickedFileBase64,
      },
    };
  }

  const trimmedCsv = input.pastedCsvText.trim();
  if (!trimmedCsv) {
    return {
      error: "Paste your bank statement CSV rows before tapping Parse Statement.",
    };
  }

  return {
    payload: {
      account_id: accountId,
      institution: input.institution,
      file_name: `${input.institution === "auto" ? "statement" : input.institution}-pasted.csv`,
      file_format: "csv",
      csv_text: trimmedCsv,
    },
  };
}
