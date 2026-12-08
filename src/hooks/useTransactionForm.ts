import { useState, useEffect, useCallback, useRef } from "react";
import { Alert, Platform } from "react-native";
import { DateTimePickerEvent } from "@react-native-community/datetimepicker";
import { AccountRecord, AccountsService } from "../services/accounts/accounts";
import {
  CategoryRecord,
  CategoriesService,
} from "../services/categories/categories";
import { ExpenseNaturesService } from "../services/categories/expenseNatures";
import {
  HouseholdPartnerSummary,
  HouseholdService,
} from "../services/household/household";
import {
  AllocationMode,
  ResponsibilityType,
  TransactionRecord,
  TransactionScope,
  TransactionStatus,
  TransactionType,
  TransactionsService,
} from "../services/transactions/transactions";
import { useAuthStore } from "../store/useAuthStore";
import { useFinanceRefreshStore } from "../store/useFinanceRefreshStore";
import { dedupeNamedOptions } from "../utils/dedupeOptions";
import {
  PayerRole,
  parseYmdToLocalDate,
  resolveTransactionScope,
  resolveTransactionStatus,
  validateAndBuildTransactionPayload,
} from "../utils/transactionFormatting";
import { ExpenseNatureOption } from "../components/transactions/AccountCategoryPickers";

interface UseTransactionFormParams {
  isVisible: boolean;
  initialData?: TransactionRecord | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function useTransactionForm({
  isVisible,
  initialData,
  onClose,
  onSuccess,
}: UseTransactionFormParams) {
  const currentUserId = useAuthStore((state) => state.user?.id ?? null);

  const [type, setType] = useState<TransactionType>("expense");
  const [amountText, setAmountText] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState<Date>(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const [accounts, setAccounts] = useState<AccountRecord[]>([]);
  const [selectedAccountId, setSelectedAccountId] = useState("");
  const [transferToAccountId, setTransferToAccountId] = useState("");
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [natures, setNatures] = useState<ExpenseNatureOption[]>([]);
  const [selectedNature, setSelectedNature] = useState("one-off");
  const [partner, setPartner] = useState<HouseholdPartnerSummary | null>(null);

  const [scope, setScope] = useState<TransactionScope>("shared");
  const [status, setStatus] = useState<TransactionStatus>("posted");
  const [responsibilityType, setResponsibilityType] =
    useState<ResponsibilityType>("personal");
  const [payerRole, setPayerRole] = useState<PayerRole>("me");
  const [allocationMode, setAllocationMode] = useState<AllocationMode>("mine");
  const [customMyShareText, setCustomMyShareText] = useState("");
  const [hasEditedSplit, setHasEditedSplit] = useState(false);
  const [hasEditedPayer, setHasEditedPayer] = useState(false);

  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isAddingNature, setIsAddingNature] = useState(false);
  const [newNatureName, setNewNatureName] = useState("");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingOption, setIsSavingOption] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  // Reset form fields ONLY on modal open or edited transaction change (never on async accounts fetch).
  useEffect(() => {
    if (!isVisible) return;
    setFormError(null);
    setShowDatePicker(false);
    setIsAddingCategory(false);
    setNewCategoryName("");
    setIsAddingNature(false);
    setNewNatureName("");

    if (initialData) {
      setType(initialData.type || "expense");
      setAmountText(String(Math.abs(Number(initialData.amount) || 0)));
      setNote(initialData.note || "");
      setDate(parseYmdToLocalDate(initialData.date));
      setSelectedAccountId(initialData.account_id || "");
      setTransferToAccountId(initialData.transfer_to_account_id || "");
      setSelectedCategoryId(initialData.category_id || "");
      setSelectedNature(initialData.expense_nature || "one-off");
      setScope(resolveTransactionScope(initialData));
      setStatus(resolveTransactionStatus(initialData));
      setResponsibilityType(initialData.responsibility_type || "personal");
      setAllocationMode("mine");
      setCustomMyShareText("");
      setHasEditedSplit(false);
      setHasEditedPayer(true);
    } else {
      setType("expense");
      setAmountText("");
      setNote("");
      setDate(new Date());
      setSelectedAccountId("");
      setTransferToAccountId("");
      setSelectedCategoryId("");
      setSelectedNature("one-off");
      setScope("shared");
      setStatus("posted");
      setResponsibilityType("personal");
      setPayerRole("me");
      setAllocationMode("mine");
      setCustomMyShareText("");
      setHasEditedSplit(false);
      setHasEditedPayer(false);
    }
  }, [initialData, isVisible]);

  const fetchReferenceData = useCallback(async () => {
    const [accountsRes, categoriesRes, naturesRes, householdRes] =
      await Promise.allSettled([
        AccountsService.getAll(),
        CategoriesService.getAll(),
        ExpenseNaturesService.getAll(),
        HouseholdService.getHousehold(),
      ]);

    if (!mountedRef.current) return;

    if (accountsRes.status === "fulfilled" && Array.isArray(accountsRes.value)) {
      const accountList = accountsRes.value;
      setAccounts(accountList);
      if (!initialData && accountList.length > 0) {
        setSelectedAccountId((current) => current || accountList[0].id);
        if (accountList.length > 1) {
          setTransferToAccountId((current) => current || accountList[1].id);
        }
      }
    }

    if (
      categoriesRes.status === "fulfilled" &&
      Array.isArray(categoriesRes.value)
    ) {
      const sorted = [...categoriesRes.value].sort((first, second) =>
        first.name.localeCompare(second.name),
      );
      setCategories(sorted);
    }

    if (naturesRes.status === "fulfilled" && Array.isArray(naturesRes.value)) {
      const unique = dedupeNamedOptions(naturesRes.value);
      setNatures(unique);
      if (!initialData && unique.length > 0) {
        const hasOneOff = unique.some((option) => option.name === "one-off");
        setSelectedNature(
          (current) => current || (hasOneOff ? "one-off" : unique[0].name),
        );
      }
    }

    if (householdRes.status === "fulfilled") {
      const resolvedPartner = householdRes.value?.partner ?? null;
      setPartner(resolvedPartner);
      if (initialData) {
        if (initialData.paid_by_id === null) {
          setPayerRole("joint");
        } else if (
          resolvedPartner &&
          initialData.paid_by_id === resolvedPartner.id
        ) {
          setPayerRole("partner");
        } else {
          setPayerRole("me");
        }
      }
    }
  }, [initialData]);

  useEffect(() => {
    if (isVisible) {
      fetchReferenceData();
    }
  }, [isVisible, fetchReferenceData]);

  const handleSelectAccount = (accountId: string) => {
    setSelectedAccountId(accountId);
    setFormError(null);
    if (!initialData && !hasEditedPayer) {
      const chosen = accounts.find((account) => account.id === accountId);
      setPayerRole(chosen?.is_joint ? "joint" : "me");
    }
  };

  const handleSelectType = (nextType: TransactionType) => {
    setType(nextType);
    setFormError(null);
    if (nextType === "transfer") {
      setSelectedCategoryId("");
      if (!transferToAccountId) {
        const alternative = accounts.find(
          (account) => account.id !== selectedAccountId,
        );
        if (alternative) {
          setTransferToAccountId(alternative.id);
        }
      }
      return;
    }
    const targetCategoryType = nextType === "income" ? "income" : "expense";
    const currentCategory = categories.find(
      (category) => category.id === selectedCategoryId,
    );
    if (currentCategory && currentCategory.type !== targetCategoryType) {
      setSelectedCategoryId("");
    }
  };

  const handleSelectScope = (nextScope: TransactionScope) => {
    setScope(nextScope);
    setFormError(null);
    if (nextScope === "private") {
      setResponsibilityType("personal");
      setAllocationMode("mine");
      setHasEditedSplit(true);
    }
  };

  const handleSelectResponsibility = (next: ResponsibilityType) => {
    setResponsibilityType(next);
    if (next === "reimbursable_split" && allocationMode === "mine" && partner) {
      setAllocationMode("equal_split");
      setHasEditedSplit(true);
    }
  };

  const handleCreateCategory = async () => {
    const trimmed = newCategoryName.trim();
    if (!trimmed) return;
    setIsSavingOption(true);
    setFormError(null);
    try {
      const categoryType = type === "income" ? "income" : "expense";
      const created = await CategoriesService.create({
        name: trimmed,
        type: categoryType,
      });
      if (created && mountedRef.current) {
        setCategories((previous) =>
          [...previous, created].sort((first, second) =>
            first.name.localeCompare(second.name),
          ),
        );
        setSelectedCategoryId(created.id);
        setNewCategoryName("");
        setIsAddingCategory(false);
      }
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Could not add that category.",
      );
    } finally {
      if (mountedRef.current) setIsSavingOption(false);
    }
  };

  const handleCreateNature = async () => {
    const trimmed = newNatureName.trim().toLowerCase();
    if (!trimmed) return;
    setIsSavingOption(true);
    setFormError(null);
    try {
      const created = await ExpenseNaturesService.create({ name: trimmed });
      if (created && mountedRef.current) {
        setNatures((previous) =>
          dedupeNamedOptions([...previous, created]).sort((first, second) =>
            first.name.localeCompare(second.name),
          ),
        );
        setSelectedNature(created.name);
        setNewNatureName("");
        setIsAddingNature(false);
      }
    } catch (err: unknown) {
      setFormError(
        err instanceof Error ? err.message : "Could not add that expense nature.",
      );
    } finally {
      if (mountedRef.current) setIsSavingOption(false);
    }
  };

  const handleDateChange = (_event: DateTimePickerEvent, selected?: Date) => {
    setShowDatePicker(Platform.OS === "ios");
    if (selected) {
      setDate(selected);
    }
  };

  const handleSubmit = async () => {
    setFormError(null);
    const { payload, error } = validateAndBuildTransactionPayload({
      id: initialData?.id,
      type,
      amountText,
      note,
      date,
      accountId: selectedAccountId,
      transferToAccountId,
      categoryId: selectedCategoryId,
      expenseNature: selectedNature,
      scope,
      status,
      responsibilityType,
      payerRole,
      allocationMode,
      customMyShareText,
      currentUserId,
      partnerId: partner?.id ?? null,
      includeSplitFields: !initialData || hasEditedSplit || scope === "private",
    });

    if (error || !payload) {
      setFormError(error || "Check the fields above and try again.");
      return;
    }

    setIsSubmitting(true);
    try {
      if (initialData?.id) {
        await TransactionsService.update(payload);
      } else {
        await TransactionsService.create(payload);
      }
      useFinanceRefreshStore.getState().triggerRefresh("transactions");
      onSuccess();
      onClose();
    } catch (err: unknown) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Could not save this transaction. Please try again.",
      );
    } finally {
      if (mountedRef.current) setIsSubmitting(false);
    }
  };

  const handleDelete = () => {
    if (!initialData?.id) return;
    Alert.alert(
      "Delete transaction",
      "Are you sure you want to remove this transaction from your ledger?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setIsSubmitting(true);
            try {
              await TransactionsService.delete({ id: initialData.id });
              useFinanceRefreshStore.getState().triggerRefresh("transactions");
              onSuccess();
              onClose();
            } catch (err: unknown) {
              setFormError(
                err instanceof Error
                  ? err.message
                  : "Could not delete this transaction.",
              );
            } finally {
              if (mountedRef.current) setIsSubmitting(false);
            }
          },
        },
      ],
    );
  };

  return {
    type,
    amountText,
    note,
    date,
    showDatePicker,
    accounts,
    selectedAccountId,
    transferToAccountId,
    categories,
    selectedCategoryId,
    natures,
    selectedNature,
    partner,
    scope,
    status,
    responsibilityType,
    payerRole,
    allocationMode,
    customMyShareText,
    hasEditedSplit,
    isAddingCategory,
    newCategoryName,
    isAddingNature,
    newNatureName,
    isSubmitting,
    isSavingOption,
    formError,
    setAmountText: (value: string) => {
      setAmountText(value);
      if (formError) setFormError(null);
    },
    setNote,
    setShowDatePicker,
    setTransferToAccountId: (id: string) => {
      setTransferToAccountId(id);
      setFormError(null);
    },
    setSelectedCategoryId,
    setSelectedNature,
    setStatus,
    setPayerRole: (next: PayerRole) => {
      setPayerRole(next);
      setHasEditedPayer(true);
    },
    setAllocationMode: (next: AllocationMode) => {
      setAllocationMode(next);
      setHasEditedSplit(true);
    },
    setCustomMyShareText: (value: string) => {
      setCustomMyShareText(value);
      setHasEditedSplit(true);
    },
    toggleAddCategory: () => setIsAddingCategory((previous) => !previous),
    setNewCategoryName,
    toggleAddNature: () => setIsAddingNature((previous) => !previous),
    setNewNatureName,
    handleSelectAccount,
    handleSelectType,
    handleSelectScope,
    handleSelectResponsibility,
    handleCreateCategory,
    handleCreateNature,
    handleDateChange,
    handleSubmit,
    handleDelete,
  };
}
