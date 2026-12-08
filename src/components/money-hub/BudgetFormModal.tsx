import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { Trash2, X, Calendar } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import {
  BudgetExpenseKind,
  BudgetRecord,
  BudgetsService,
} from "../../services/budgets/budgets";
import { CategoryRecord } from "../../services/categories/categories";
import {
  formatMonthYearLabel,
  getBudgetCategoryName,
} from "../../utils/budgetMetrics";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";
import { ChipOptionGroup } from "../ui/ChipOptionGroup";

interface BudgetFormModalProps {
  visible: boolean;
  editingBudget: BudgetRecord | null;
  selectedMonth: number;
  selectedYear: number;
  categories: CategoryRecord[];
  existingBudgetsForMonth: BudgetRecord[];
  onClose: () => void;
  onSaved: () => void;
}

const EXPENSE_KIND_OPTIONS: { value: BudgetExpenseKind; label: string }[] = [
  { value: "variable", label: "Variable" },
  { value: "fixed", label: "Fixed" },
];

const SCOPE_OPTIONS: { value: "personal" | "shared"; label: string }[] = [
  { value: "personal", label: "Personal" },
  { value: "shared", label: "Shared Household" },
];

export const BudgetFormModal = ({
  visible,
  editingBudget,
  selectedMonth,
  selectedYear,
  categories,
  existingBudgetsForMonth,
  onClose,
  onSaved,
}: BudgetFormModalProps) => {
  const { colors, spacing, radius } = useAppTheme();

  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [amountText, setAmountText] = useState("");
  const [expenseKind, setExpenseKind] = useState<BudgetExpenseKind>("variable");
  const [scope, setScope] = useState<"personal" | "shared">("personal");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isSavingRef = useRef(false);

  useEffect(() => {
    if (!visible) return;
    if (editingBudget) {
      setSelectedCategoryId(editingBudget.category_id);
      setAmountText(String(editingBudget.amount ?? ""));
      setExpenseKind(
        editingBudget.expense_kind === "fixed" ? "fixed" : "variable",
      );
      setScope(editingBudget.is_shared ? "shared" : "personal");
    } else {
      setSelectedCategoryId("");
      setAmountText("");
      setExpenseKind("variable");
      setScope("personal");
    }
    setErrorMessage(null);
    setIsSaving(false);
    isSavingRef.current = false;
  }, [visible, editingBudget]);

  const availableCategories = categories.filter(
    (category) =>
      !existingBudgetsForMonth.some(
        (existing) => existing.category_id === category.id,
      ),
  );

  const handleSelectCategory = (category: CategoryRecord) => {
    setSelectedCategoryId(category.id);
    if (category.default_expense_kind === "fixed") {
      setExpenseKind("fixed");
    } else if (category.default_expense_kind === "variable") {
      setExpenseKind("variable");
    }
    setErrorMessage(null);
  };

  const handleSave = async () => {
    if (isSavingRef.current) return;

    if (!editingBudget && !selectedCategoryId) {
      setErrorMessage("Choose a category for this budget.");
      return;
    }

    const parsedAmount = Number(amountText.trim().replace(/,/g, ""));
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setErrorMessage("Enter a monthly limit greater than £0.");
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);
    setErrorMessage(null);

    try {
      if (editingBudget) {
        await BudgetsService.update({
          id: editingBudget.id,
          amount: Number(parsedAmount.toFixed(2)),
          is_shared: scope === "shared",
          expense_kind: expenseKind,
        });
      } else {
        await BudgetsService.create({
          category_id: selectedCategoryId,
          amount: Number(parsedAmount.toFixed(2)),
          month: selectedMonth,
          year: selectedYear,
          is_shared: scope === "shared",
          expense_kind: expenseKind,
        });
      }
      useFinanceRefreshStore.getState().triggerRefresh("budgets");
      onSaved();
      onClose();
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't save this budget. Please try again.";
      setErrorMessage(message);
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    if (!editingBudget || isSavingRef.current) return;
    Alert.alert(
      "Delete budget",
      `Remove the ${formatMonthYearLabel(editingBudget.month || selectedMonth, editingBudget.year || selectedYear)} budget for "${getBudgetCategoryName(editingBudget)}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            isSavingRef.current = true;
            setIsSaving(true);
            try {
              await BudgetsService.delete({ id: editingBudget.id });
              useFinanceRefreshStore.getState().triggerRefresh("budgets");
              onSaved();
              onClose();
            } catch (error) {
              const message =
                error instanceof Error && error.message
                  ? error.message
                  : "We couldn't delete this budget.";
              setErrorMessage(message);
            } finally {
              isSavingRef.current = false;
              setIsSaving(false);
            }
          },
        },
      ],
    );
  };

  const periodLabel = formatMonthYearLabel(
    editingBudget?.month || selectedMonth,
    editingBudget?.year || selectedYear,
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={styles.modalOverlay}
      >
        <View
          style={[
            styles.modalContent,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.modalHeader}>
            <View style={{ flex: 1 }}>
              <AppText variant="sectionTitle" weight="bold">
                {editingBudget ? "Edit Budget" : "New Monthly Budget"}
              </AppText>
              <View style={[styles.periodRow, { marginTop: 4 }]}>
                <Calendar size={13} color={colors.primary} />
                <AppText
                  variant="caption"
                  weight="semibold"
                  color="primary"
                  style={{ marginLeft: 5 }}
                >
                  {periodLabel}
                  {editingBudget
                    ? ` • ${getBudgetCategoryName(editingBudget)}`
                    : ""}
                </AppText>
              </View>
            </View>
            <View style={styles.headerActions}>
              {editingBudget ? (
                <TouchableOpacity
                  onPress={handleDelete}
                  disabled={isSaving}
                  style={{ padding: 4, marginRight: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel="Delete budget"
                >
                  <Trash2 color={colors.danger} size={20} />
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                onPress={onClose}
                disabled={isSaving}
                style={{ padding: 4 }}
                accessibilityRole="button"
                accessibilityLabel="Close budget modal"
              >
                <X color={colors.textSecondary} size={20} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: spacing.md }}
          >
            {!editingBudget && (
              <View style={{ marginBottom: spacing.sm }}>
                <AppText
                  variant="label"
                  weight="semibold"
                  color="textSecondary"
                  style={{ marginBottom: 6 }}
                >
                  Category
                </AppText>
                {availableCategories.length > 0 ? (
                  <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={styles.chipRow}
                  >
                    {availableCategories.map((category) => {
                      const selected = selectedCategoryId === category.id;
                      return (
                        <TouchableOpacity
                          key={category.id}
                          style={[
                            styles.chip,
                            {
                              borderRadius: radius.md,
                              borderColor: selected
                                ? colors.primary
                                : colors.border,
                              backgroundColor: selected
                                ? colors.primary
                                : colors.surfaceMuted,
                            },
                          ]}
                          onPress={() => handleSelectCategory(category)}
                          activeOpacity={0.75}
                        >
                          <AppText
                            variant="caption"
                            weight="semibold"
                            color={selected ? "white" : "textPrimary"}
                          >
                            {category.name}
                          </AppText>
                        </TouchableOpacity>
                      );
                    })}
                  </ScrollView>
                ) : (
                  <AppText variant="caption" color="textSecondary">
                    All expense categories already have a budget for{" "}
                    {periodLabel}. Tap any budget card to edit its limit.
                  </AppText>
                )}
              </View>
            )}

            <Input
              label="Monthly Limit (£)"
              placeholder="e.g. 450.00"
              keyboardType="decimal-pad"
              value={amountText}
              onChangeText={(text) => {
                setAmountText(text);
                setErrorMessage(null);
              }}
            />

            <ChipOptionGroup
              label="Budget Scope"
              options={SCOPE_OPTIONS}
              selectedValue={scope}
              onSelect={setScope}
            />

            <ChipOptionGroup
              label="Expense Kind"
              options={EXPENSE_KIND_OPTIONS}
              selectedValue={expenseKind}
              onSelect={setExpenseKind}
            />

            {errorMessage ? (
              <AppText
                variant="caption"
                color="danger"
                style={{ marginTop: spacing.sm }}
              >
                {errorMessage}
              </AppText>
            ) : null}

            <View style={[styles.modalButtons, { marginTop: spacing.md }]}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={onClose}
                disabled={isSaving}
                style={{ flex: 1, marginRight: spacing.sm }}
              />
              <AppButton
                title={editingBudget ? "Update Budget" : "Create Budget"}
                onPress={handleSave}
                isLoading={isSaving}
                disabled={!editingBudget && availableCategories.length === 0}
                style={{ flex: 1 }}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "flex-end",
  },
  modalContent: {
    maxHeight: "88%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 14,
  },
  periodRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  chipRow: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  modalButtons: {
    flexDirection: "row",
  },
});
