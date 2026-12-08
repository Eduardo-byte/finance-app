import React from "react";
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import { Lock, Users } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../../components/ui/AppText";

export interface DraftSelectOption {
  label: string;
  value: string;
}

export type TransactionDraftType =
  | "expense"
  | "income"
  | "transfer"
  | "refund"
  | "saving";
export type TransactionResponsibility =
  | "personal"
  | "agreed_responsibility"
  | "reimbursable_split";
export type TransactionAllocationMode = "mine" | "equal_split";
export type TransactionScope = "household" | "shared" | "private";

interface Props {
  txType: TransactionDraftType;
  onChangeTxType: (val: TransactionDraftType) => void;
  amount: string;
  onChangeAmount: (val: string) => void;
  description: string;
  onChangeDescription: (val: string) => void;
  date: string;
  onChangeDate: (val: string) => void;
  accountId: string;
  onChangeAccountId: (val: string) => void;
  accountOptions: DraftSelectOption[];
  transferToAccountId: string;
  onChangeTransferToAccountId: (val: string) => void;
  categoryName: string;
  onChangeCategoryName: (val: string) => void;
  categoryId: string;
  onSelectCategory: (id: string, name: string) => void;
  categoryOptions: DraftSelectOption[];
  paidById: string;
  onChangePaidById: (val: string) => void;
  payerOptions: DraftSelectOption[];
  responsibilityType: TransactionResponsibility;
  onChangeResponsibilityType: (val: TransactionResponsibility) => void;
  allocationMode: TransactionAllocationMode;
  onChangeAllocationMode: (val: TransactionAllocationMode) => void;
  scope: TransactionScope;
  onChangeScope: (val: TransactionScope) => void;
}

const TX_TYPES: { label: string; value: TransactionDraftType }[] = [
  { label: "Expense", value: "expense" },
  { label: "Income", value: "income" },
  { label: "Transfer", value: "transfer" },
  { label: "Refund", value: "refund" },
];

const RESPONSIBILITIES: { label: string; value: TransactionResponsibility }[] = [
  { label: "Personal", value: "personal" },
  { label: "Agreed", value: "agreed_responsibility" },
  { label: "Split", value: "reimbursable_split" },
];

const SPLIT_MODES: { label: string; value: TransactionAllocationMode }[] = [
  { label: "100% Mine", value: "mine" },
  { label: "50/50 Split", value: "equal_split" },
];

const SCOPES: { label: string; value: TransactionScope }[] = [
  { label: "Household", value: "household" },
  { label: "Shared", value: "shared" },
  { label: "Private", value: "private" },
];

export const TransactionDraftEditFields = ({
  txType,
  onChangeTxType,
  amount,
  onChangeAmount,
  description,
  onChangeDescription,
  date,
  onChangeDate,
  accountId,
  onChangeAccountId,
  accountOptions,
  transferToAccountId,
  onChangeTransferToAccountId,
  categoryName,
  onChangeCategoryName,
  categoryId,
  onSelectCategory,
  categoryOptions,
  paidById,
  onChangePaidById,
  payerOptions,
  responsibilityType,
  onChangeResponsibilityType,
  allocationMode,
  onChangeAllocationMode,
  scope,
  onChangeScope,
}: Props) => {
  const { colors, radius } = useAppTheme();

  const inputStyle = [
    styles.input,
    {
      color: colors.textPrimary,
      borderColor: colors.border,
      borderRadius: radius.md,
      backgroundColor: colors.background,
    },
  ];

  const renderChipRow = (
    label: string,
    options: DraftSelectOption[],
    selectedValue: string,
    onSelect: (opt: DraftSelectOption) => void,
    scrollable = false,
  ) => {
    const content = options.map((opt) => {
      const active = selectedValue === opt.value;
      return (
        <TouchableOpacity
          key={opt.value}
          onPress={() => onSelect(opt)}
          style={[
            styles.chip,
            !scrollable && styles.flexChip,
            {
              backgroundColor: active ? colors.primary : colors.background,
              borderColor: active ? colors.primary : colors.border,
              borderRadius: radius.md,
            },
          ]}
        >
          <AppText
            variant="caption"
            weight={active ? "bold" : "medium"}
            style={{ color: active ? "#ffffff" : colors.textSecondary }}
          >
            {opt.label}
          </AppText>
        </TouchableOpacity>
      );
    });

    return (
      <View style={styles.section}>
        <AppText variant="caption" color="textSecondary" style={styles.sectionLabel}>
          {label}
        </AppText>
        {scrollable ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipRow}
          >
            {content}
          </ScrollView>
        ) : (
          <View style={styles.chipRow}>{content}</View>
        )}
      </View>
    );
  };

  const typeOptions =
    txType === "saving"
      ? [...TX_TYPES, { label: "Saving", value: "saving" as const }]
      : TX_TYPES;

  return (
    <View style={styles.container}>
      {renderChipRow("Type", typeOptions, txType, (opt) =>
        onChangeTxType(opt.value as TransactionDraftType),
      )}

      <View style={styles.fieldRow}>
        <AppText variant="caption" color="textSecondary" style={styles.fieldLabel}>
          Amount (£)
        </AppText>
        <TextInput
          value={amount}
          onChangeText={onChangeAmount}
          keyboardType="decimal-pad"
          style={inputStyle}
        />
      </View>

      <View style={styles.fieldRow}>
        <AppText variant="caption" color="textSecondary" style={styles.fieldLabel}>
          Description
        </AppText>
        <TextInput
          value={description}
          onChangeText={onChangeDescription}
          style={inputStyle}
        />
      </View>

      <View style={styles.fieldRow}>
        <AppText variant="caption" color="textSecondary" style={styles.fieldLabel}>
          Date
        </AppText>
        <TextInput
          value={date}
          onChangeText={onChangeDate}
          placeholder="YYYY-MM-DD"
          placeholderTextColor={colors.textSecondary}
          style={inputStyle}
        />
      </View>

      {accountOptions.length > 0
        ? renderChipRow(
            txType === "transfer" ? "From Account" : "Account",
            accountOptions,
            accountId,
            (opt) => onChangeAccountId(opt.value),
            true,
          )
        : null}

      {txType === "transfer" && accountOptions.length > 0
        ? renderChipRow(
            "To Account",
            accountOptions.filter((opt) => opt.value !== accountId),
            transferToAccountId,
            (opt) => onChangeTransferToAccountId(opt.value),
            true,
          )
        : null}

      {txType !== "transfer" ? (
        <View style={styles.section}>
          <View style={styles.fieldRow}>
            <AppText variant="caption" color="textSecondary" style={styles.fieldLabel}>
              Category
            </AppText>
            <TextInput
              value={categoryName}
              onChangeText={onChangeCategoryName}
              style={inputStyle}
            />
          </View>
          {categoryOptions.length > 0 ? (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[styles.chipRow, { marginTop: 6 }]}
            >
              {categoryOptions.slice(0, 12).map((opt) => {
                const active =
                  categoryId === opt.value ||
                  categoryName.toLowerCase() === opt.label.toLowerCase();
                return (
                  <TouchableOpacity
                    key={opt.value}
                    onPress={() => onSelectCategory(opt.value, opt.label)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primary : colors.background,
                        borderColor: active ? colors.primary : colors.border,
                        borderRadius: radius.md,
                      },
                    ]}
                  >
                    <AppText
                      variant="caption"
                      style={{ color: active ? "#ffffff" : colors.textSecondary }}
                    >
                      {opt.label}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          ) : null}
        </View>
      ) : null}

      {payerOptions.length > 1
        ? renderChipRow("Paid By", payerOptions, paidById, (opt) =>
            onChangePaidById(opt.value),
          )
        : null}

      {txType === "expense" || txType === "refund" ? (
        <>
          {renderChipRow(
            "Responsibility",
            RESPONSIBILITIES,
            responsibilityType,
            (opt) =>
              onChangeResponsibilityType(opt.value as TransactionResponsibility),
          )}
          {responsibilityType === "reimbursable_split"
            ? renderChipRow("Split", SPLIT_MODES, allocationMode, (opt) =>
                onChangeAllocationMode(opt.value as TransactionAllocationMode),
              )
            : null}
        </>
      ) : null}

      <View style={styles.section}>
        <AppText variant="caption" color="textSecondary" style={styles.sectionLabel}>
          Visibility Scope
        </AppText>
        <View style={styles.chipRow}>
          {SCOPES.map((item) => {
            const active = scope === item.value;
            return (
              <TouchableOpacity
                key={item.value}
                onPress={() => onChangeScope(item.value)}
                style={[
                  styles.chip,
                  styles.flexChip,
                  {
                    backgroundColor: active ? colors.primary : colors.background,
                    borderColor: active ? colors.primary : colors.border,
                    borderRadius: radius.md,
                  },
                ]}
              >
                {item.value === "private" ? (
                  <Lock size={12} color={active ? "#ffffff" : colors.textSecondary} />
                ) : (
                  <Users size={12} color={active ? "#ffffff" : colors.textSecondary} />
                )}
                <AppText
                  variant="caption"
                  style={{
                    marginLeft: 4,
                    color: active ? "#ffffff" : colors.textSecondary,
                  }}
                >
                  {item.label}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { gap: 8 },
  section: { marginTop: 2 },
  sectionLabel: { marginBottom: 4 },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  fieldLabel: { width: "28%" },
  input: {
    borderWidth: 1,
    flex: 1,
    fontSize: 13,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  chipRow: { flexDirection: "row", gap: 6 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 9,
  },
  flexChip: { flex: 1 },
});
