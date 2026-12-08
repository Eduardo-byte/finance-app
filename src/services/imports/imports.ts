import apiClient from "../core/apiClient";

export type StatementInstitution =
  | "auto"
  | "hsbc"
  | "chase"
  | "revolut"
  | "generic_csv";

export type StatementFileFormat = "csv" | "pdf";

export type StatementImportStatus = "review" | "confirmed" | "cancelled";

export type SuggestedImportTransactionType =
  | "expense"
  | "income"
  | "refund"
  | "transfer"
  | "debt_payment";

export type StatementImportRowStatus =
  | "ready"
  | "review_required"
  | "duplicate"
  | "skipped"
  | "committed";

export type ImportScope = "shared" | "household" | "private";

export interface StatementImportRecord {
  id: string;
  user_id: string;
  account_id: string;
  institution: Exclude<StatementInstitution, "auto">;
  file_format: StatementFileFormat;
  file_name: string | null;
  file_hash: string;
  opening_balance_minor: number | null;
  closing_balance_minor: number | null;
  reconciled_balance_diff_minor: number | null;
  statement_period_start: string | null;
  statement_period_end: string | null;
  status: StatementImportStatus;
  created_at: string;
  confirmed_at: string | null;
}

export interface StatementImportRowRecord {
  id: string;
  import_id: string;
  row_index: number;
  tx_date: string;
  raw_description: string;
  merchant_normalized: string | null;
  amount_minor: number;
  balance_after_minor: number | null;
  suggested_type: SuggestedImportTransactionType;
  suggested_category_id: string | null;
  suggested_transfer_account_id: string | null;
  suggested_debt_id: string | null;
  confidence_score: number;
  row_status: StatementImportRowStatus;
  fingerprint: string;
  committed_transaction_id: string | null;
}

export interface StatementReconciliationSummary {
  status: "reconciled" | "mismatch" | "unavailable";
  openingBalanceMinor: number | null;
  openingBalance: number | null;
  closingBalanceMinor: number | null;
  closingBalance: number | null;
  netRowsSumMinor: number;
  netRowsSum: number;
  expectedClosingBalanceMinor: number | null;
  expectedClosingBalance: number | null;
  reconciledBalanceDiffMinor: number | null;
  reconciledBalanceDiff: number | null;
  totalRows: number;
  readyCount: number;
  reviewRequiredCount: number;
  duplicateCount: number;
  transferCount: number;
  debtPaymentCount: number;
  refundCount: number;
  incomeCount: number;
  expenseCount: number;
}

export interface StatementImportDetailResponse {
  import: StatementImportRecord;
  rows: StatementImportRowRecord[];
  reconciliation: StatementReconciliationSummary;
  warnings: string[];
  alreadyImported?: boolean;
}

export interface ParseStatementPayload {
  account_id: string;
  file_name?: string;
  file_format?: StatementFileFormat;
  institution?: StatementInstitution;
  file_content_base64?: string;
  csv_text?: string;
}

export interface UpdateImportRowPayload {
  merchant_normalized?: string | null;
  suggested_type?: SuggestedImportTransactionType;
  suggested_category_id?: string | null;
  suggested_transfer_account_id?: string | null;
  suggested_debt_id?: string | null;
  row_status?: Exclude<StatementImportRowStatus, "committed">;
}

export interface ConfirmImportPayload {
  include_review_required?: boolean;
  skip_review_required?: boolean;
  row_ids?: string[];
  default_scope?: ImportScope;
}

export interface ConfirmImportResponse {
  import: StatementImportRecord;
  rows: StatementImportRowRecord[];
  committedCount: number;
  skippedCount: number;
  duplicateCount: number;
  reconciledPlannedEventsCount: number;
  alreadyConfirmed: boolean;
}

export const ImportsService = {
  list: async (accountId?: string): Promise<StatementImportRecord[]> => {
    const path = accountId
      ? `/imports?account_id=${encodeURIComponent(accountId)}`
      : "/imports";
    return apiClient.get(path);
  },

  parse: async (
    payload: ParseStatementPayload,
  ): Promise<StatementImportDetailResponse> => {
    return apiClient.post("/imports/parse", payload);
  },

  getById: async (id: string): Promise<StatementImportDetailResponse> => {
    return apiClient.get(`/imports/${encodeURIComponent(id)}`);
  },

  updateRow: async (
    importId: string,
    rowId: string,
    payload: UpdateImportRowPayload,
  ): Promise<StatementImportRowRecord> => {
    return apiClient.patch(
      `/imports/${encodeURIComponent(importId)}/rows/${encodeURIComponent(rowId)}`,
      payload,
    );
  },

  confirm: async (
    importId: string,
    payload: ConfirmImportPayload = {},
  ): Promise<ConfirmImportResponse> => {
    return apiClient.post(
      `/imports/${encodeURIComponent(importId)}/confirm`,
      payload,
    );
  },

  delete: async (importId: string): Promise<{ success: boolean }> => {
    return apiClient.delete(`/imports/${encodeURIComponent(importId)}`);
  },
};
