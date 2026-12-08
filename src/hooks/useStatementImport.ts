import { useState, useEffect, useCallback, useRef, useMemo } from "react";
import * as DocumentPicker from "expo-document-picker";
import { File } from "expo-file-system";
import { AccountRecord, AccountsService } from "../services/accounts/accounts";
import {
  CategoryRecord,
  CategoriesService,
} from "../services/categories/categories";
import { DebtRecord, DebtsService } from "../services/debts/debts";
import {
  ConfirmImportResponse,
  ImportScope,
  ImportsService,
  StatementFileFormat,
  StatementImportDetailResponse,
  StatementImportRecord,
  StatementInstitution,
  UpdateImportRowPayload,
} from "../services/imports/imports";
import { useFinanceRefreshStore } from "../store/useFinanceRefreshStore";
import {
  ImportRowFilter,
  filterImportRows,
  inferFileFormatFromName,
  inferInstitutionFromAccount,
  recomputeReconciliationCounts,
  validateParseRequest,
} from "../utils/statementImportFormatting";

export type ImportModalStep = "upload" | "review" | "confirmed";
export type ImportInputMode = "file" | "paste";

interface UseStatementImportParams {
  visible: boolean;
  initialAccountId?: string | null;
  onImported?: () => void;
  onClose: () => void;
}

export function useStatementImport({
  visible,
  initialAccountId,
  onImported,
  onClose,
}: UseStatementImportParams) {
  const [step, setStep] = useState<ImportModalStep>("upload");
  const [uploadMode, setUploadMode] = useState<ImportInputMode>("file");

  const [accounts, setAccounts] = useState<AccountRecord[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [debts, setDebts] = useState<DebtRecord[]>([]);
  const [recentImports, setRecentImports] = useState<StatementImportRecord[]>(
    [],
  );

  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [institution, setInstitution] = useState<StatementInstitution>("auto");
  const [pickedFileName, setPickedFileName] = useState<string | null>(null);
  const [pickedFileSize, setPickedFileSize] = useState<number | null>(null);
  const [pickedFileFormat, setPickedFileFormat] =
    useState<StatementFileFormat>("csv");
  const [pickedFileBase64, setPickedFileBase64] = useState<string | null>(null);
  const [pastedCsvText, setPastedCsvText] = useState("");

  const [detail, setDetail] = useState<StatementImportDetailResponse | null>(
    null,
  );
  const [rowFilter, setRowFilter] = useState<ImportRowFilter>("all");
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [savingRowId, setSavingRowId] = useState<string | null>(null);
  const [defaultScope, setDefaultScope] = useState<ImportScope>("shared");
  const [skipReviewRequired, setSkipReviewRequired] = useState(false);

  const [confirmResult, setConfirmResult] =
    useState<ConfirmImportResponse | null>(null);
  const [isLoadingRefs, setIsLoadingRefs] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [isConfirming, setIsConfirming] = useState(false);
  const [isDeletingDraft, setIsDeletingDraft] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Reset modal flow whenever opened fresh
  useEffect(() => {
    if (!visible) return;
    setStep("upload");
    setUploadMode("file");
    setPickedFileName(null);
    setPickedFileSize(null);
    setPickedFileFormat("csv");
    setPickedFileBase64(null);
    setPastedCsvText("");
    setDetail(null);
    setRowFilter("all");
    setExpandedRowId(null);
    setDefaultScope("shared");
    setSkipReviewRequired(false);
    setConfirmResult(null);
    setErrorMessage(null);
    setSelectedAccountId(initialAccountId || "");
  }, [visible, initialAccountId]);

  const loadReferenceData = useCallback(async () => {
    setIsLoadingRefs(true);
    const [accountsRes, categoriesRes, debtsRes, importsRes] =
      await Promise.allSettled([
        AccountsService.getAll(),
        CategoriesService.getAll(),
        DebtsService.getAll({ status: "active" }),
        ImportsService.list(),
      ]);

    if (!mountedRef.current) return;

    if (accountsRes.status === "fulfilled" && Array.isArray(accountsRes.value)) {
      const accountList = accountsRes.value;
      setAccounts(accountList);

      const resolvedAccount =
        accountList.find((account) => account.id === initialAccountId) ||
        accountList[0] ||
        null;
      if (resolvedAccount) {
        setSelectedAccountId((current) => current || resolvedAccount.id);
        setInstitution(inferInstitutionFromAccount(resolvedAccount.institution));
      }
    }

    if (
      categoriesRes.status === "fulfilled" &&
      Array.isArray(categoriesRes.value)
    ) {
      setCategories(
        [...categoriesRes.value].sort((first, second) =>
          first.name.localeCompare(second.name),
        ),
      );
    }

    if (debtsRes.status === "fulfilled" && Array.isArray(debtsRes.value)) {
      setDebts(debtsRes.value);
    }

    if (importsRes.status === "fulfilled" && Array.isArray(importsRes.value)) {
      setRecentImports(importsRes.value.slice(0, 6));
    }

    setIsLoadingRefs(false);
  }, [initialAccountId]);

  useEffect(() => {
    if (visible) {
      loadReferenceData();
    }
  }, [visible, loadReferenceData]);

  const handleSelectAccount = (accountId: string) => {
    setSelectedAccountId(accountId);
    setErrorMessage(null);
    const account = accounts.find((item) => item.id === accountId);
    if (account) {
      setInstitution(inferInstitutionFromAccount(account.institution));
    }
  };

  const handlePickDocument = async () => {
    setErrorMessage(null);
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "text/csv",
          "text/comma-separated-values",
          "application/pdf",
          "text/plain",
          "*/*",
        ],
        copyToCacheDirectory: true,
        multiple: false,
      });

      if (result.canceled || !result.assets?.[0]) {
        return;
      }

      const asset = result.assets[0];
      const base64 =
        typeof asset.base64 === "string" && asset.base64.length > 0
          ? asset.base64
          : await new File(asset.uri).base64();

      if (!mountedRef.current) return;

      setPickedFileName(asset.name || "statement.csv");
      setPickedFileSize(asset.size ?? null);
      setPickedFileFormat(inferFileFormatFromName(asset.name, asset.mimeType));
      setPickedFileBase64(base64);
    } catch (err: unknown) {
      if (!mountedRef.current) return;
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Could not read that file. Try another CSV or PDF statement.",
      );
    }
  };

  const handleParseStatement = async () => {
    setErrorMessage(null);
    const { payload, error } = validateParseRequest({
      accountId: selectedAccountId,
      institution,
      uploadMode,
      pickedFileName,
      pickedFileFormat,
      pickedFileBase64,
      pastedCsvText,
    });

    if (error || !payload) {
      setErrorMessage(error || "Check the statement fields and try again.");
      return;
    }

    setIsParsing(true);
    try {
      const parsedDetail = await ImportsService.parse(payload);
      if (!mountedRef.current) return;
      setDetail(parsedDetail);
      setRowFilter(
        parsedDetail.reconciliation.reviewRequiredCount > 0
          ? "review_required"
          : "all",
      );
      setExpandedRowId(null);
      setSkipReviewRequired(false);
      setStep("review");
    } catch (err: unknown) {
      if (!mountedRef.current) return;
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Could not parse this bank statement. Check the format and try again.",
      );
    } finally {
      if (mountedRef.current) setIsParsing(false);
    }
  };

  const handleOpenExistingImport = async (importId: string) => {
    setErrorMessage(null);
    setIsParsing(true);
    try {
      const loaded = await ImportsService.getById(importId);
      if (!mountedRef.current) return;
      setDetail(loaded);
      setRowFilter(
        loaded.reconciliation.reviewRequiredCount > 0
          ? "review_required"
          : "all",
      );
      setExpandedRowId(null);
      setSkipReviewRequired(false);
      setStep("review");
    } catch (err: unknown) {
      if (!mountedRef.current) return;
      setErrorMessage(
        err instanceof Error ? err.message : "Could not open that import.",
      );
    } finally {
      if (mountedRef.current) setIsParsing(false);
    }
  };

  const handleUpdateRow = async (
    rowId: string,
    patch: UpdateImportRowPayload,
  ) => {
    if (!detail) return;
    setSavingRowId(rowId);
    setErrorMessage(null);
    try {
      const updated = await ImportsService.updateRow(
        detail.import.id,
        rowId,
        patch,
      );
      if (!mountedRef.current) return;
      setDetail((previous) => {
        if (!previous) return previous;
        const nextRows = previous.rows.map((row) =>
          row.id === rowId ? updated : row,
        );
        return {
          ...previous,
          rows: nextRows,
          reconciliation: recomputeReconciliationCounts(
            previous.reconciliation,
            nextRows,
          ),
        };
      });
      setExpandedRowId(null);
    } catch (err: unknown) {
      if (!mountedRef.current) return;
      setErrorMessage(
        err instanceof Error ? err.message : "Could not update that row.",
      );
    } finally {
      if (mountedRef.current) setSavingRowId(null);
    }
  };

  const handleConfirmImport = async () => {
    if (!detail) return;
    setErrorMessage(null);

    const unresolvedCount = detail.reconciliation.reviewRequiredCount;
    if (
      detail.import.status !== "confirmed" &&
      unresolvedCount > 0 &&
      !skipReviewRequired
    ) {
      setErrorMessage(
        `${unresolvedCount} ${unresolvedCount === 1 ? "row still needs" : "rows still need"} review. Edit or skip them above, or turn on "Skip remaining review items".`,
      );
      return;
    }

    setIsConfirming(true);
    try {
      const response = await ImportsService.confirm(detail.import.id, {
        default_scope: defaultScope,
        skip_review_required: skipReviewRequired,
      });
      if (!mountedRef.current) return;
      setConfirmResult(response);
      setStep("confirmed");
      useFinanceRefreshStore.getState().triggerRefresh("imports");
      onImported?.();
    } catch (err: unknown) {
      if (!mountedRef.current) return;
      setErrorMessage(
        err instanceof Error
          ? err.message
          : "Could not confirm this statement import.",
      );
    } finally {
      if (mountedRef.current) setIsConfirming(false);
    }
  };

  const handleDeleteImport = async (importId: string, returnToUpload = false) => {
    setIsDeletingDraft(true);
    setErrorMessage(null);
    try {
      await ImportsService.delete(importId);
      if (!mountedRef.current) return;
      setRecentImports((previous) =>
        previous.filter((item) => item.id !== importId),
      );
      if (returnToUpload) {
        setDetail(null);
        setStep("upload");
      }
    } catch (err: unknown) {
      if (!mountedRef.current) return;
      setErrorMessage(
        err instanceof Error ? err.message : "Could not remove that import draft.",
      );
    } finally {
      if (mountedRef.current) setIsDeletingDraft(false);
    }
  };

  const filteredRows = useMemo(
    () => (detail ? filterImportRows(detail.rows, rowFilter) : []),
    [detail, rowFilter],
  );

  return {
    step,
    uploadMode,
    accounts,
    categories,
    debts,
    recentImports,
    selectedAccountId,
    institution,
    pickedFileName,
    pickedFileSize,
    pickedFileFormat,
    pastedCsvText,
    detail,
    filteredRows,
    rowFilter,
    expandedRowId,
    savingRowId,
    defaultScope,
    skipReviewRequired,
    confirmResult,
    isLoadingRefs,
    isParsing,
    isConfirming,
    isDeletingDraft,
    errorMessage,
    setStep,
    setUploadMode: (mode: ImportInputMode) => {
      setUploadMode(mode);
      setErrorMessage(null);
    },
    setInstitution,
    setPastedCsvText: (value: string) => {
      setPastedCsvText(value);
      if (errorMessage) setErrorMessage(null);
    },
    setRowFilter,
    setExpandedRowId,
    setDefaultScope,
    setSkipReviewRequired,
    handleSelectAccount,
    handlePickDocument,
    handleParseStatement,
    handleOpenExistingImport,
    handleUpdateRow,
    handleConfirmImport,
    handleDeleteImport,
    handleDone: () => {
      onClose();
    },
  };
}
