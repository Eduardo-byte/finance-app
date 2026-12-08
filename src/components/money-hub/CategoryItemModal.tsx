import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { Trash2, X } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import {
  CategoriesService,
  CategoryExpenseKind,
  CategoryPriority,
  CategoryRecord,
  CategoryType,
} from "../../services/categories/categories";
import { ExpenseNaturesService } from "../../services/categories/expenseNatures";
import { AccountTypesService } from "../../services/accounts/accountTypes";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";

export type CategoryTabMode = "categories" | "natures" | "types";

export interface EditableTaxonomyItem {
  id: string;
  user_id?: string;
  name: string;
  type?: string;
  icon?: string | null;
  default_expense_kind?: CategoryExpenseKind;
  default_priority?: CategoryPriority;
}

interface CategoryItemModalProps {
  visible: boolean;
  mode: CategoryTabMode;
  editingItem: EditableTaxonomyItem | null;
  onClose: () => void;
  onSaved: () => void;
}

export const CategoryItemModal = ({
  visible,
  mode,
  editingItem,
  onClose,
  onSaved,
}: CategoryItemModalProps) => {
  const { colors, spacing, radius } = useAppTheme();

  const [itemName, setItemName] = useState("");
  const [categoryType, setCategoryType] = useState<CategoryType>("expense");
  const [expenseKind, setExpenseKind] =
    useState<CategoryExpenseKind>("variable");
  const [priority, setPriority] = useState<CategoryPriority>("discretionary");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isSavingRef = useRef(false);

  useEffect(() => {
    if (!visible) return;
    const castCategory = editingItem as CategoryRecord | null;
    setItemName(editingItem?.name ?? "");
    setCategoryType(castCategory?.type === "income" ? "income" : "expense");
    setExpenseKind(
      castCategory?.default_expense_kind === "fixed" ? "fixed" : "variable",
    );
    setPriority(
      castCategory?.default_priority === "essential"
        ? "essential"
        : "discretionary",
    );
    setErrorMessage(null);
    setIsSaving(false);
    isSavingRef.current = false;
  }, [visible, editingItem]);

  const entityLabel =
    mode === "categories"
      ? "Category"
      : mode === "natures"
        ? "Expense Nature"
        : "Account Type";

  const handleSave = async () => {
    if (isSavingRef.current) return;

    const trimmedName = itemName.trim();
    if (!trimmedName) {
      setErrorMessage(`Enter a name for this ${entityLabel.toLowerCase()}.`);
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);
    setErrorMessage(null);

    try {
      if (mode === "categories") {
        const payload = {
          id: editingItem?.id,
          name: trimmedName,
          type: categoryType,
          icon: editingItem?.icon || "tags",
          default_expense_kind:
            categoryType === "expense" ? expenseKind : "variable",
          default_priority:
            categoryType === "expense" ? priority : "discretionary",
        };
        if (editingItem) {
          await CategoriesService.update(payload);
        } else {
          await CategoriesService.create(payload);
        }
      } else if (mode === "natures") {
        if (editingItem) {
          await ExpenseNaturesService.update({
            id: editingItem.id,
            name: trimmedName,
          });
        } else {
          await ExpenseNaturesService.create({ name: trimmedName });
        }
      } else {
        if (editingItem) {
          await AccountTypesService.update({
            id: editingItem.id,
            name: trimmedName,
          });
        } else {
          await AccountTypesService.create({ name: trimmedName });
        }
      }

      useFinanceRefreshStore.getState().triggerRefresh("categories");
      onSaved();
      onClose();
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : `We couldn't save this ${entityLabel.toLowerCase()}.`;
      setErrorMessage(message);
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    if (!editingItem || isSavingRef.current) return;

    Alert.alert(
      `Delete ${entityLabel}`,
      `Are you sure you want to delete "${editingItem.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            isSavingRef.current = true;
            setIsSaving(true);
            try {
              if (mode === "categories") {
                await CategoriesService.delete({ id: editingItem.id });
              } else if (mode === "natures") {
                await ExpenseNaturesService.delete({ id: editingItem.id });
              } else {
                await AccountTypesService.delete({ id: editingItem.id });
              }
              useFinanceRefreshStore.getState().triggerRefresh("categories");
              onSaved();
              onClose();
            } catch (error) {
              const message =
                error instanceof Error && error.message
                  ? error.message
                  : `We couldn't delete this ${entityLabel.toLowerCase()}.`;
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

  const renderSegmentedOption = <T extends string>(
    label: string,
    value: T,
    options: { value: T; label: string }[],
    onSelect: (next: T) => void,
  ) => (
    <View style={{ marginTop: spacing.sm }}>
      <AppText
        variant="label"
        weight="semibold"
        color="textSecondary"
        style={{ marginBottom: 6 }}
      >
        {label}
      </AppText>
      <View style={styles.segmentedRow}>
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.segmentedPill,
                {
                  borderRadius: radius.md,
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected
                    ? colors.primary
                    : colors.surfaceMuted,
                },
              ]}
              onPress={() => onSelect(option.value)}
              activeOpacity={0.75}
            >
              <AppText
                variant="caption"
                weight="semibold"
                color={selected ? "white" : "textPrimary"}
              >
                {option.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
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
            <AppText variant="sectionTitle" weight="bold">
              {editingItem ? `Edit ${entityLabel}` : `New ${entityLabel}`}
            </AppText>
            <View style={styles.headerActions}>
              {editingItem ? (
                <TouchableOpacity
                  onPress={handleDelete}
                  disabled={isSaving}
                  style={{ padding: 4, marginRight: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${entityLabel}`}
                >
                  <Trash2 color={colors.danger} size={20} />
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                onPress={onClose}
                disabled={isSaving}
                style={{ padding: 4 }}
                accessibilityRole="button"
                accessibilityLabel="Close modal"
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
            <Input
              label={`${entityLabel} Name`}
              placeholder={
                mode === "categories"
                  ? "e.g. Groceries or Freelance Income"
                  : mode === "natures"
                    ? "e.g. Essential"
                    : "e.g. Current Account"
              }
              value={itemName}
              onChangeText={(text) => {
                setItemName(text);
                setErrorMessage(null);
              }}
            />

            {mode === "categories" && (
              <>
                {renderSegmentedOption(
                  "Category Type",
                  categoryType,
                  [
                    { value: "expense", label: "Expense" },
                    { value: "income", label: "Income" },
                  ],
                  setCategoryType,
                )}

                {categoryType === "expense" && (
                  <>
                    {renderSegmentedOption(
                      "Default Spending Type",
                      expenseKind,
                      [
                        { value: "fixed", label: "Fixed" },
                        { value: "variable", label: "Variable" },
                      ],
                      setExpenseKind,
                    )}

                    {renderSegmentedOption(
                      "Default Priority",
                      priority,
                      [
                        { value: "essential", label: "Essential" },
                        { value: "discretionary", label: "Discretionary" },
                      ],
                      setPriority,
                    )}
                  </>
                )}
              </>
            )}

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
                title={editingItem ? "Update" : "Create"}
                onPress={handleSave}
                isLoading={isSaving}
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
    alignItems: "center",
    marginBottom: 14,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  segmentedRow: {
    flexDirection: "row",
    gap: 8,
  },
  segmentedPill: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  modalButtons: {
    flexDirection: "row",
  },
});
