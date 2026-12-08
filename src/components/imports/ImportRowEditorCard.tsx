import React, { useState, useEffect } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { ChevronDown, ChevronUp } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";
import { ChipOptionGroup } from "../ui/ChipOptionGroup";
import { AccountRecord } from "../../services/accounts/accounts";
import { CategoryRecord } from "../../services/categories/categories";
import { DebtRecord } from "../../services/debts/debts";
import {
  StatementImportRowRecord,
  SuggestedImportTransactionType,
  UpdateImportRowPayload,
} from "../../services/imports/imports";
import {
  IMPORT_ROW_TYPE_OPTIONS,
  formatConfidencePercent,
  getRowStatusLabel,
  getSuggestedTypeLabel,
} from "../../utils/statementImportFormatting";
import { formatGbp, formatShortDateUtc } from "../../utils/formatters";

interface ImportRowEditorCardProps {
  row: StatementImportRowRecord;
  sourceAccountId: string;
  accounts: AccountRecord[];
  categories: CategoryRecord[];
  debts: DebtRecord[];
  isExpanded: boolean;
  isSaving: boolean;
  isLocked: boolean;
  onToggleExpand: () => void;
  onSaveRow: (rowId: string, patch: UpdateImportRowPayload) => void;
}

export const ImportRowEditorCard = ({
  row,
  sourceAccountId,
  accounts,
  categories,
  debts,
  isExpanded,
  isSaving,
  isLocked,
  onToggleExpand,
  onSaveRow,
}: ImportRowEditorCardProps) => {
  const { colors, radius } = useAppTheme();

  const [merchantText, setMerchantText] = useState(
    row.merchant_normalized || row.raw_description,
  );
  const [suggestedType, setSuggestedType] =
    useState<SuggestedImportTransactionType>(row.suggested_type);
  const [categoryId, setCategoryId] = useState(row.suggested_category_id || "");
  const [transferAccountId, setTransferAccountId] = useState(
    row.suggested_transfer_account_id || "",
  );
  const [debtId, setDebtId] = useState(row.suggested_debt_id || "");

  useEffect(() => {
    setMerchantText(row.merchant_normalized || row.raw_description);
    setSuggestedType(row.suggested_type);
    setCategoryId(row.suggested_category_id || "");
    setTransferAccountId(row.suggested_transfer_account_id || "");
    setDebtId(row.suggested_debt_id || "");
  }, [row, isExpanded]);

  const amountMajor = Number(row.amount_minor || 0) / 100;
  const isPositive = amountMajor > 0;
  const confidencePct = formatConfidencePercent(row.confidence_score);
  const canEdit = !isLocked && row.row_status !== "committed";

  const statusColor =
    row.row_status === "ready" || row.row_status === "committed"
      ? "success"
      : row.row_status === "review_required"
        ? "warning"
        : "textSecondary";

  const statusBorderColor =
    row.row_status === "review_required"
      ? colors.warning
      : row.row_status === "ready" || row.row_status === "committed"
        ? colors.success
        : colors.border;

  const categoryTargetType = suggestedType === "income" ? "income" : "expense";
  const visibleCategories = categories.filter(
    (category) => category.type === categoryTargetType,
  );
  const transferAccounts = accounts.filter(
    (account) => account.id !== sourceAccountId,
  );

  const handleSave = (nextStatus: "ready" | "skipped") => {
    onSaveRow(row.id, {
      merchant_normalized: merchantText.trim() || null,
      suggested_type: suggestedType,
      suggested_category_id:
        suggestedType === "transfer" || suggestedType === "debt_payment"
          ? null
          : categoryId || null,
      suggested_transfer_account_id:
        suggestedType === "transfer" ? transferAccountId || null : null,
      suggested_debt_id:
        suggestedType === "debt_payment" ? debtId || null : null,
      row_status: nextStatus,
    });
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor:
            row.row_status === "review_required"
              ? colors.warning
              : colors.border,
          borderRadius: radius.md,
        },
      ]}
    >
      <TouchableOpacity
        onPress={canEdit ? onToggleExpand : undefined}
        activeOpacity={canEdit ? 0.75 : 1}
        style={styles.summaryRow}
      >
        <View style={styles.leftCol}>
          <AppText variant="body" weight="semibold" numberOfLines={1}>
            {row.merchant_normalized || row.raw_description}
          </AppText>
          <AppText variant="label" color="textSecondary" numberOfLines={1}>
            {formatShortDateUtc(row.tx_date)} ·{" "}
            {getSuggestedTypeLabel(row.suggested_type)} · {confidencePct}% match
          </AppText>
          <View style={styles.badgeRow}>
            <View
              style={[
                styles.statusBadge,
                {
                  borderColor: statusBorderColor,
                  backgroundColor: colors.surfaceMuted,
                },
              ]}
            >
              <AppText variant="label" weight="semibold" color={statusColor}>
                {getRowStatusLabel(row.row_status)}
              </AppText>
            </View>
          </View>
        </View>

        <View style={styles.rightCol}>
          <AppText
            variant="body"
            weight="bold"
            color={isPositive ? "success" : "danger"}
          >
            {formatGbp(amountMajor, { showSign: true })}
          </AppText>
          {canEdit ? (
            isExpanded ? (
              <ChevronUp size={16} color={colors.textSecondary} />
            ) : (
              <ChevronDown size={16} color={colors.textSecondary} />
            )
          ) : null}
        </View>
      </TouchableOpacity>

      {isExpanded && canEdit ? (
        <View style={[styles.editorBody, { borderTopColor: colors.border }]}>
          <AppText variant="label" color="textSecondary">
            Bank text: {row.raw_description}
          </AppText>

          <Input
            label="Merchant / Description"
            value={merchantText}
            onChangeText={setMerchantText}
            containerStyle={{ marginVertical: 4 }}
          />

          <ChipOptionGroup
            label="Row Type"
            options={IMPORT_ROW_TYPE_OPTIONS}
            selectedValue={suggestedType}
            onSelect={setSuggestedType}
          />

          {suggestedType === "transfer" ? (
            <View style={{ marginTop: 10 }}>
              <AppText
                variant="label"
                weight="semibold"
                color="textSecondary"
                style={{ marginBottom: 6 }}
              >
                Linked Account
              </AppText>
              <View style={styles.chipWrap}>
                {transferAccounts.map((account) => {
                  const selected = transferAccountId === account.id;
                  return (
                    <TouchableOpacity
                      key={account.id}
                      style={[
                        styles.chip,
                        {
                          borderRadius: radius.sm,
                          borderColor: selected ? colors.primary : colors.border,
                          backgroundColor: selected
                            ? colors.primary
                            : colors.surfaceMuted,
                        },
                      ]}
                      onPress={() => setTransferAccountId(account.id)}
                    >
                      <AppText
                        variant="label"
                        weight="semibold"
                        color={selected ? "white" : "textPrimary"}
                      >
                        {account.name}
                      </AppText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ) : suggestedType === "debt_payment" ? (
            <View style={{ marginTop: 10 }}>
              <AppText
                variant="label"
                weight="semibold"
                color="textSecondary"
                style={{ marginBottom: 6 }}
              >
                Linked Debt
              </AppText>
              <View style={styles.chipWrap}>
                {debts.length > 0 ? (
                  debts.map((debt) => {
                    const selected = debtId === debt.id;
                    return (
                      <TouchableOpacity
                        key={debt.id}
                        style={[
                          styles.chip,
                          {
                            borderRadius: radius.sm,
                            borderColor: selected
                              ? colors.primary
                              : colors.border,
                            backgroundColor: selected
                              ? colors.primary
                              : colors.surfaceMuted,
                          },
                        ]}
                        onPress={() => setDebtId(debt.id)}
                      >
                        <AppText
                          variant="label"
                          weight="semibold"
                          color={selected ? "white" : "textPrimary"}
                        >
                          {debt.creditor}
                        </AppText>
                      </TouchableOpacity>
                    );
                  })
                ) : (
                  <AppText variant="label" color="textSecondary">
                    No active debts found.
                  </AppText>
                )}
              </View>
            </View>
          ) : (
            <View style={{ marginTop: 10 }}>
              <AppText
                variant="label"
                weight="semibold"
                color="textSecondary"
                style={{ marginBottom: 6 }}
              >
                Category
              </AppText>
              <View style={styles.chipWrap}>
                {visibleCategories.map((category) => {
                  const selected = categoryId === category.id;
                  return (
                    <TouchableOpacity
                      key={category.id}
                      style={[
                        styles.chip,
                        {
                          borderRadius: radius.sm,
                          borderColor: selected ? colors.primary : colors.border,
                          backgroundColor: selected
                            ? colors.primary
                            : colors.surfaceMuted,
                        },
                      ]}
                      onPress={() => setCategoryId(category.id)}
                    >
                      <AppText
                        variant="label"
                        weight="semibold"
                        color={selected ? "white" : "textPrimary"}
                      >
                        {category.name}
                      </AppText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          )}

          <View style={styles.actionRow}>
            <AppButton
              title="Mark Ready"
              onPress={() => handleSave("ready")}
              isLoading={isSaving}
              style={{ flex: 1 }}
            />
            <AppButton
              title="Skip Row"
              onPress={() => handleSave("skipped")}
              variant="outline"
              disabled={isSaving}
              style={{ flex: 1 }}
            />
          </View>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 12,
    marginBottom: 10,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  leftCol: {
    flex: 1,
    gap: 3,
  },
  rightCol: {
    alignItems: "flex-end",
    gap: 4,
  },
  badgeRow: {
    flexDirection: "row",
    marginTop: 2,
  },
  statusBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  editorBody: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 6,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
  },
  actionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 12,
  },
});
