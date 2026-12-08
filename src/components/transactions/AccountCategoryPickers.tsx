import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { Plus, Users } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";
import { AccountRecord } from "../../services/accounts/accounts";
import { CategoryRecord } from "../../services/categories/categories";
import { TransactionType } from "../../services/transactions/transactions";
import { formatGbp } from "../../utils/formatters";

export interface ExpenseNatureOption {
  id?: string;
  name: string;
}

interface AccountCategoryPickersProps {
  type: TransactionType;
  accounts: AccountRecord[];
  selectedAccountId: string;
  onSelectAccount: (accountId: string) => void;
  categories: CategoryRecord[];
  selectedCategoryId: string;
  onSelectCategory: (categoryId: string) => void;
  isAddingCategory: boolean;
  newCategoryName: string;
  onToggleAddCategory: () => void;
  onChangeNewCategoryName: (value: string) => void;
  onCreateCategory: () => void;
  natures: ExpenseNatureOption[];
  selectedNature: string;
  onSelectNature: (nature: string) => void;
  isAddingNature: boolean;
  newNatureName: string;
  onToggleAddNature: () => void;
  onChangeNewNatureName: (value: string) => void;
  onCreateNature: () => void;
  isSavingOption: boolean;
}

export const AccountCategoryPickers = ({
  type,
  accounts,
  selectedAccountId,
  onSelectAccount,
  categories,
  selectedCategoryId,
  onSelectCategory,
  isAddingCategory,
  newCategoryName,
  onToggleAddCategory,
  onChangeNewCategoryName,
  onCreateCategory,
  natures,
  selectedNature,
  onSelectNature,
  isAddingNature,
  newNatureName,
  onToggleAddNature,
  onChangeNewNatureName,
  onCreateNature,
  isSavingOption,
}: AccountCategoryPickersProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const categoryFilterType = type === "income" ? "income" : "expense";
  const visibleCategories = categories.filter(
    (category) => category.type === categoryFilterType,
  );

  return (
    <View style={{ marginTop: spacing.md }}>
      <View style={styles.sectionHeader}>
        <AppText variant="label" weight="semibold" color="textSecondary">
          Category{type === "refund" ? " (Expense Offset)" : ""}
        </AppText>
        <TouchableOpacity
          onPress={onToggleAddCategory}
          style={styles.inlineAddTrigger}
          activeOpacity={0.7}
          accessibilityLabel="Add new category"
        >
          <Plus size={16} color={colors.primary} />
          <AppText variant="caption" weight="semibold" color="primary">
            New
          </AppText>
        </TouchableOpacity>
      </View>

      {isAddingCategory ? (
        <View style={styles.inlineRow}>
          <Input
            placeholder="New category name"
            value={newCategoryName}
            onChangeText={onChangeNewCategoryName}
            containerStyle={{ flex: 1, marginVertical: 0 }}
          />
          <AppButton
            title="Add"
            onPress={onCreateCategory}
            isLoading={isSavingOption}
            style={styles.inlineButton}
          />
        </View>
      ) : null}

      <View style={styles.chipWrap}>
        {visibleCategories.length > 0 ? (
          visibleCategories.map((category) => {
            const isSelected = selectedCategoryId === category.id;
            return (
              <TouchableOpacity
                key={category.id}
                style={[
                  styles.chip,
                  {
                    borderRadius: radius.md,
                    backgroundColor: isSelected
                      ? colors.primary
                      : colors.surfaceMuted,
                    borderColor: isSelected ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => onSelectCategory(category.id)}
                activeOpacity={0.75}
              >
                <AppText
                  variant="caption"
                  weight="semibold"
                  color={isSelected ? "white" : "textPrimary"}
                >
                  {category.name}
                </AppText>
              </TouchableOpacity>
            );
          })
        ) : (
          <AppText variant="caption" color="textSecondary">
            No {categoryFilterType} categories yet. Tap New to add one.
          </AppText>
        )}
      </View>

      {type === "expense" ? (
        <View style={{ marginTop: spacing.md }}>
          <View style={styles.sectionHeader}>
            <AppText variant="label" weight="semibold" color="textSecondary">
              Nature of Expense
            </AppText>
            <TouchableOpacity
              onPress={onToggleAddNature}
              style={styles.inlineAddTrigger}
              activeOpacity={0.7}
              accessibilityLabel="Add new expense nature"
            >
              <Plus size={16} color={colors.primary} />
              <AppText variant="caption" weight="semibold" color="primary">
                New
              </AppText>
            </TouchableOpacity>
          </View>

          {isAddingNature ? (
            <View style={styles.inlineRow}>
              <Input
                placeholder="New nature name"
                value={newNatureName}
                onChangeText={onChangeNewNatureName}
                containerStyle={{ flex: 1, marginVertical: 0 }}
              />
              <AppButton
                title="Add"
                onPress={onCreateNature}
                isLoading={isSavingOption}
                style={styles.inlineButton}
              />
            </View>
          ) : null}

          <View style={styles.chipWrap}>
            {natures.map((option) => {
              const isSelected = selectedNature === option.name;
              const formattedLabel =
                option.name.charAt(0).toUpperCase() + option.name.slice(1);
              return (
                <TouchableOpacity
                  key={option.id || option.name}
                  style={[
                    styles.chip,
                    {
                      borderRadius: radius.md,
                      backgroundColor: isSelected
                        ? colors.primary
                        : colors.surfaceMuted,
                      borderColor: isSelected ? colors.primary : colors.border,
                    },
                  ]}
                  onPress={() => onSelectNature(option.name)}
                  activeOpacity={0.75}
                >
                  <AppText
                    variant="caption"
                    weight="semibold"
                    color={isSelected ? "white" : "textPrimary"}
                  >
                    {formattedLabel}
                  </AppText>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      ) : null}

      <View style={{ marginTop: spacing.md }}>
        <AppText
          variant="label"
          weight="semibold"
          color="textSecondary"
          style={{ marginBottom: 8 }}
        >
          Account
        </AppText>
        {accounts.length > 0 ? (
          accounts.map((account) => {
            const isSelected = selectedAccountId === account.id;
            return (
              <TouchableOpacity
                key={account.id}
                style={[
                  styles.accountRow,
                  {
                    borderRadius: radius.md,
                    borderColor: isSelected ? colors.primary : colors.border,
                    backgroundColor: isSelected
                      ? colors.surfaceMuted
                      : colors.surface,
                  },
                ]}
                onPress={() => onSelectAccount(account.id)}
                activeOpacity={0.75}
              >
                <View style={styles.accountLeft}>
                  <AppText
                    variant="body"
                    weight={isSelected ? "bold" : "medium"}
                    color={isSelected ? "primary" : "textPrimary"}
                    numberOfLines={1}
                  >
                    {account.name}
                  </AppText>
                  {account.is_joint ? (
                    <View
                      style={[
                        styles.jointBadge,
                        {
                          backgroundColor: colors.surfaceMuted,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <Users size={11} color={colors.primary} />
                      <AppText variant="label" weight="semibold" color="primary">
                        Joint
                      </AppText>
                    </View>
                  ) : null}
                </View>
                <AppText
                  variant="caption"
                  weight="semibold"
                  color={isSelected ? "primary" : "textSecondary"}
                >
                  {formatGbp(Number(account.balance) || 0)}
                </AppText>
              </TouchableOpacity>
            );
          })
        ) : (
          <AppText variant="caption" color="textSecondary">
            No accounts found. Add one in Money Hub first.
          </AppText>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  inlineAddTrigger: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  inlineRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
  },
  inlineButton: {
    minWidth: 72,
    minHeight: 46,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderWidth: 1,
  },
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderWidth: 1,
    marginBottom: 8,
    minHeight: 46,
  },
  accountLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    marginRight: 8,
  },
  jointBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
});
