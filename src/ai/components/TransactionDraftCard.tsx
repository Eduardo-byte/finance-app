import React, { useMemo, useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Check, Edit2, Sparkles, X } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { AppBadge } from "../../components/ui/AppBadge";
import { AiActionDraft } from "../types/ai";
import {
  DraftSelectOption,
  TransactionAllocationMode,
  TransactionDraftEditFields,
  TransactionDraftType,
  TransactionResponsibility,
  TransactionScope,
} from "./TransactionDraftEditFields";

interface Props {
  draft: AiActionDraft;
  onConfirm: (updatedDraft: AiActionDraft) => Promise<void>;
  onCancel: () => void;
}

function getFieldOptions(draft: AiActionDraft, key: string): DraftSelectOption[] {
  const field = draft.editableFields?.find((f) => f.key === key);
  return Array.isArray(field?.options) ? field.options : [];
}

function normalizeTxType(raw: unknown): TransactionDraftType {
  if (
    raw === "expense" ||
    raw === "income" ||
    raw === "transfer" ||
    raw === "refund" ||
    raw === "saving"
  ) {
    return raw;
  }
  return "expense";
}

function normalizeResponsibility(raw: unknown): TransactionResponsibility {
  if (
    raw === "personal" ||
    raw === "agreed_responsibility" ||
    raw === "reimbursable_split"
  ) {
    return raw;
  }
  return "personal";
}

export const TransactionDraftCard = ({ draft, onConfirm, onCancel }: Props) => {
  const { colors, spacing, radius } = useAppTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const accountOptions = useMemo(
    () => getFieldOptions(draft, "account_id"),
    [draft],
  );
  const categoryOptions = useMemo(
    () => getFieldOptions(draft, "category_id"),
    [draft],
  );
  const payerOptions = useMemo(
    () => getFieldOptions(draft, "paid_by_id"),
    [draft],
  );

  const [txType, setTxType] = useState<TransactionDraftType>(
    normalizeTxType(draft.type || draft.payload?.type),
  );
  const [amount, setAmount] = useState(
    String(draft.amount ?? draft.payload?.amount ?? 0),
  );
  const [description, setDescription] = useState(
    draft.description || String(draft.payload?.note ?? ""),
  );
  const [categoryId, setCategoryId] = useState(
    String(draft.payload?.category_id ?? ""),
  );
  const [categoryName, setCategoryName] = useState(
    draft.categoryName || String(draft.payload?.category_name ?? "Uncategorized"),
  );
  const [accountId, setAccountId] = useState(
    String(draft.payload?.account_id ?? accountOptions[0]?.value ?? ""),
  );
  const [transferToAccountId, setTransferToAccountId] = useState(
    String(draft.payload?.transfer_to_account_id ?? ""),
  );
  const [paidById, setPaidById] = useState(
    String(draft.payload?.paid_by_id ?? payerOptions[0]?.value ?? ""),
  );
  const [responsibilityType, setResponsibilityType] =
    useState<TransactionResponsibility>(
      normalizeResponsibility(draft.payload?.responsibility_type),
    );
  const [allocationMode, setAllocationMode] =
    useState<TransactionAllocationMode>(
      draft.payload?.allocation_mode === "equal_split" ? "equal_split" : "mine",
    );
  const [date, setDate] = useState(
    draft.date ||
      String(draft.payload?.date ?? new Date().toISOString().split("T")[0]),
  );
  const [scope, setScope] = useState<TransactionScope>(
    draft.scope || "household",
  );

  const accountLabel =
    accountOptions.find((opt) => opt.value === accountId)?.label ||
    String(draft.payload?.account_name ?? "");
  const transferToLabel =
    accountOptions.find((opt) => opt.value === transferToAccountId)?.label ||
    String(draft.payload?.transfer_to_account_name ?? "");
  const payerLabel =
    payerOptions.find((opt) => opt.value === paidById)?.label || "";

  const handleAccountChange = (nextAccountId: string) => {
    setAccountId(nextAccountId);
    if (nextAccountId && nextAccountId === transferToAccountId) {
      setTransferToAccountId("");
    }
  };

  const handleConfirm = async () => {
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert("Invalid amount", "Please enter an amount greater than £0.");
      return;
    }
    if (txType === "transfer") {
      if (!transferToAccountId) {
        Alert.alert(
          "Destination required",
          "Tap Edit and select which account to transfer money to.",
        );
        return;
      }
      if (transferToAccountId === accountId) {
        Alert.alert(
          "Choose a different account",
          "You cannot transfer money to the same account.",
        );
        return;
      }
    }

    const basePayload: Record<string, unknown> = { ...(draft.payload || {}) };
    delete basePayload.transfer_to_account_id;
    delete basePayload.category_id;
    delete basePayload.category_name;
    delete basePayload.paid_by_id;
    delete basePayload.allocation_mode;
    delete basePayload.responsibility_type;

    const cleanPayload: Record<string, unknown> = {
      ...basePayload,
      type: txType,
      amount: parsedAmount,
      note: description.trim(),
      date: date.trim(),
      scope,
      ...(accountId ? { account_id: accountId } : {}),
      ...(txType === "transfer" && transferToAccountId
        ? { transfer_to_account_id: transferToAccountId }
        : {}),
      ...(txType !== "transfer" && txType !== "saving" && categoryId
        ? { category_id: categoryId }
        : {}),
      ...(txType !== "transfer" && txType !== "saving" && categoryName.trim()
        ? { category_name: categoryName.trim() }
        : {}),
      ...(paidById ? { paid_by_id: paidById } : {}),
      ...(txType === "expense" || txType === "refund"
        ? {
            responsibility_type: responsibilityType,
            allocation_mode:
              responsibilityType === "reimbursable_split"
                ? allocationMode
                : "mine",
          }
        : {}),
    };

    setIsSubmitting(true);
    try {
      await onConfirm({
        actionType: "create_transaction",
        domain: draft.domain || "transactions",
        title: draft.title,
        summary: draft.summary,
        riskLevel: draft.riskLevel || "normal",
        needsConfirmation: true,
        payload: cleanPayload,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppCard
      variant="elevated"
      style={[styles.card, { borderColor: colors.primary }]}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Sparkles size={15} color={colors.primary} />
          <AppText
            variant="caption"
            weight="bold"
            color="primary"
            style={{ marginLeft: spacing.xs, textTransform: "uppercase" }}
          >
            Draft Transaction
          </AppText>
        </View>
        <AppBadge label={txType.replace(/_/g, " ")} variant="neutral" />
      </View>

      {isEditing ? (
        <TransactionDraftEditFields
          txType={txType}
          onChangeTxType={setTxType}
          amount={amount}
          onChangeAmount={setAmount}
          description={description}
          onChangeDescription={setDescription}
          date={date}
          onChangeDate={setDate}
          accountId={accountId}
          onChangeAccountId={handleAccountChange}
          accountOptions={accountOptions}
          transferToAccountId={transferToAccountId}
          onChangeTransferToAccountId={setTransferToAccountId}
          categoryName={categoryName}
          onChangeCategoryName={(val) => {
            setCategoryName(val);
            setCategoryId("");
          }}
          categoryId={categoryId}
          onSelectCategory={(id, name) => {
            setCategoryId(id);
            setCategoryName(name);
          }}
          categoryOptions={categoryOptions}
          paidById={paidById}
          onChangePaidById={setPaidById}
          payerOptions={payerOptions}
          responsibilityType={responsibilityType}
          onChangeResponsibilityType={setResponsibilityType}
          allocationMode={allocationMode}
          onChangeAllocationMode={setAllocationMode}
          scope={scope}
          onChangeScope={setScope}
        />
      ) : (
        <View style={styles.detailsContainer}>
          <View style={styles.receiptRow}>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" color="textSecondary">
                DESCRIPTION
              </AppText>
              <AppText variant="body" weight="semibold" style={{ marginTop: 2 }}>
                {description || "Untitled Transaction"}
              </AppText>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <AppText variant="caption" color="textSecondary">
                AMOUNT
              </AppText>
              <AppText
                variant="body"
                weight="bold"
                style={{
                  color:
                    txType === "income" || txType === "refund"
                      ? colors.success
                      : colors.textPrimary,
                  marginTop: 2,
                }}
              >
                {txType === "income" || txType === "refund" ? "+" : "-"} £
                {(parseFloat(amount) || 0).toFixed(2)}
              </AppText>
            </View>
          </View>

          <View style={styles.metaRow}>
            {accountLabel ? (
              <AppBadge
                label={
                  txType === "transfer" && transferToLabel
                    ? `${accountLabel} -> ${transferToLabel}`
                    : accountLabel
                }
                variant="neutral"
              />
            ) : null}
            {txType !== "transfer" ? (
              <AppBadge label={categoryName || "Uncategorized"} variant="neutral" />
            ) : null}
            <AppBadge label={date} variant="neutral" />
            {payerLabel && payerOptions.length > 1 ? (
              <AppBadge label={`Paid by ${payerLabel}`} variant="neutral" />
            ) : null}
            {responsibilityType === "reimbursable_split" ? (
              <AppBadge
                label={allocationMode === "equal_split" ? "50/50 Split" : "Split"}
                variant="warning"
              />
            ) : responsibilityType === "agreed_responsibility" ? (
              <AppBadge label="Agreed Bill" variant="neutral" />
            ) : null}
            <AppBadge
              label={
                scope === "private"
                  ? "Private"
                  : scope === "shared"
                    ? "Shared"
                    : "Household"
              }
              variant={scope === "private" ? "danger" : "success"}
            />
          </View>
        </View>
      )}

      <View
        style={[
          styles.actionRow,
          {
            borderTopColor: colors.border,
            marginTop: spacing.sm,
            paddingTop: spacing.sm,
          },
        ]}
      >
        <TouchableOpacity
          onPress={onCancel}
          disabled={isSubmitting}
          style={[
            styles.btn,
            styles.outlineBtn,
            { borderColor: colors.danger, borderRadius: radius.md },
          ]}
        >
          <X size={14} color={colors.danger} />
          <AppText variant="caption" style={{ marginLeft: 4, color: colors.danger }}>
            Reject
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setIsEditing((prev) => !prev)}
          disabled={isSubmitting}
          style={[
            styles.btn,
            styles.outlineBtn,
            { borderColor: colors.border, borderRadius: radius.md },
          ]}
        >
          <Edit2 size={14} color={colors.textSecondary} />
          <AppText
            variant="caption"
            style={{ marginLeft: 4, color: colors.textSecondary }}
          >
            {isEditing ? "Done" : "Edit"}
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleConfirm}
          disabled={isSubmitting}
          style={[
            styles.btn,
            { backgroundColor: colors.primary, borderRadius: radius.md },
          ]}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <Check size={14} color="#ffffff" />
              <AppText
                variant="caption"
                weight="bold"
                style={{ marginLeft: 4, color: "#ffffff" }}
              >
                Confirm
              </AppText>
            </>
          )}
        </TouchableOpacity>
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: { borderWidth: 1.5, marginVertical: 8, padding: 12, width: "100%" },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 10,
  },
  headerLeft: { flexDirection: "row", alignItems: "center" },
  detailsContainer: { gap: 10 },
  receiptRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    gap: 8,
  },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    flex: 1,
  },
  outlineBtn: { borderWidth: 1 },
});
