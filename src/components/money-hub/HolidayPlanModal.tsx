import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Switch,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { Trash2, X, Plus } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import {
  TemporaryBudgetItemKind,
  TemporaryBudgetPlan,
  TemporaryBudgetsService,
} from "../../services/budgets/temporaryBudgets";
import { CategoryRecord } from "../../services/categories/categories";
import {
  buildInitialHolidayPlanForm,
  HOLIDAY_ITEM_PRESETS,
  HOLIDAY_STATUS_OPTIONS,
  HolidayPlanFormValues,
  validateAndBuildHolidayPlanPayload,
} from "../../utils/holidayPlanForm";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";
import { ChipOptionGroup } from "../ui/ChipOptionGroup";
import { HolidayPlanItemRow } from "./HolidayPlanItemRow";

interface HolidayPlanModalProps {
  visible: boolean;
  editingPlan: TemporaryBudgetPlan | null;
  selectedMonth: number;
  selectedYear: number;
  categories: CategoryRecord[];
  onClose: () => void;
  onSaved: () => void;
}

export const HolidayPlanModal = ({
  visible,
  editingPlan,
  selectedMonth,
  selectedYear,
  categories,
  onClose,
  onSaved,
}: HolidayPlanModalProps) => {
  const { colors, spacing, radius } = useAppTheme();

  const [form, setForm] = useState<HolidayPlanFormValues>(() =>
    buildInitialHolidayPlanForm(editingPlan, selectedMonth, selectedYear),
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isSavingRef = useRef(false);
  const nextIdRef = useRef(1);

  useEffect(() => {
    if (!visible) return;
    setForm(
      buildInitialHolidayPlanForm(editingPlan, selectedMonth, selectedYear),
    );
    setErrorMessage(null);
    setIsSaving(false);
    isSavingRef.current = false;
  }, [visible, editingPlan, selectedMonth, selectedYear]);

  const updateField = <K extends keyof HolidayPlanFormValues>(
    key: K,
    value: HolidayPlanFormValues[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrorMessage(null);
  };

  const addDraftItem = (
    label = "",
    itemKind: TemporaryBudgetItemKind = "holiday_expense",
    replaces = false,
  ) => {
    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          localId: `draft-${nextIdRef.current++}`,
          label,
          plannedAmount: "",
          plannedDate: "",
          itemKind,
          replacesStandardCategory: replaces,
          categoryId: null,
        },
      ],
    }));
  };

  const handleSave = async () => {
    if (isSavingRef.current) return;

    const result = validateAndBuildHolidayPlanPayload(form);
    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);
    setErrorMessage(null);

    try {
      if (editingPlan) {
        await TemporaryBudgetsService.update({
          id: editingPlan.id,
          ...result.payload,
        });
      } else {
        await TemporaryBudgetsService.create(result.payload);
      }
      useFinanceRefreshStore.getState().triggerRefresh("budgets");
      onSaved();
      onClose();
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't save this holiday plan. Please try again.";
      setErrorMessage(message);
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    if (!editingPlan || isSavingRef.current) return;
    Alert.alert(
      "Delete holiday plan",
      `Delete "${editingPlan.name}"? Your standard monthly budgets will not be affected.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            isSavingRef.current = true;
            setIsSaving(true);
            try {
              await TemporaryBudgetsService.delete(editingPlan.id);
              useFinanceRefreshStore.getState().triggerRefresh("budgets");
              onSaved();
              onClose();
            } catch (error) {
              const message =
                error instanceof Error && error.message
                  ? error.message
                  : "We couldn't delete this holiday plan.";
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
            <AppText variant="sectionTitle" weight="bold">
              {editingPlan ? "Edit Holiday Plan" : "New Holiday Plan"}
            </AppText>
            <View style={styles.headerActions}>
              {editingPlan ? (
                <TouchableOpacity
                  onPress={handleDelete}
                  disabled={isSaving}
                  style={{ padding: 4, marginRight: 8 }}
                >
                  <Trash2 color={colors.danger} size={20} />
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                onPress={onClose}
                disabled={isSaving}
                style={{ padding: 4 }}
              >
                <X color={colors.textSecondary} size={20} />
              </TouchableOpacity>
            </View>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: spacing.lg }}
          >
            <Input
              label="Plan Name"
              placeholder="e.g. Summer Portugal Holiday"
              value={form.name}
              onChangeText={(text) => updateField("name", text)}
            />

            <View style={styles.twoCol}>
              <Input
                label="Cycle Start"
                placeholder="YYYY-MM-DD"
                value={form.cycleStart}
                onChangeText={(text) => updateField("cycleStart", text)}
                containerStyle={{ flex: 1 }}
              />
              <Input
                label="Cycle End"
                placeholder="YYYY-MM-DD"
                value={form.cycleEnd}
                onChangeText={(text) => updateField("cycleEnd", text)}
                containerStyle={{ flex: 1 }}
              />
            </View>

            <ChipOptionGroup
              label="Plan Status"
              options={HOLIDAY_STATUS_OPTIONS}
              selectedValue={form.status}
              onSelect={(next) => updateField("status", next)}
            />

            <View style={styles.twoCol}>
              <Input
                label="Savings Kept (£)"
                placeholder="500"
                keyboardType="decimal-pad"
                value={form.savingsText}
                onChangeText={(text) => updateField("savingsText", text)}
                containerStyle={{ flex: 1 }}
              />
              <Input
                label="Safety Buffer (£)"
                placeholder="100"
                keyboardType="decimal-pad"
                value={form.bufferText}
                onChangeText={(text) => updateField("bufferText", text)}
                containerStyle={{ flex: 1 }}
              />
            </View>

            <View style={styles.twoCol}>
              <Input
                label="Income Override (£)"
                placeholder="Auto"
                keyboardType="decimal-pad"
                value={form.incomeOverrideText}
                onChangeText={(text) => updateField("incomeOverrideText", text)}
                containerStyle={{ flex: 1 }}
              />
              <Input
                label="Fixed Bills Override (£)"
                placeholder="Auto"
                keyboardType="decimal-pad"
                value={form.fixedOverrideText}
                onChangeText={(text) => updateField("fixedOverrideText", text)}
                containerStyle={{ flex: 1 }}
              />
            </View>

            <View style={[styles.switchRow, { borderColor: colors.border }]}>
              <View style={{ flex: 1, paddingRight: spacing.sm }}>
                <AppText variant="body" weight="semibold">
                  Shared Household Plan
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  Visible to both partners without altering standard budgets.
                </AppText>
              </View>
              <Switch
                value={form.isShared}
                onValueChange={(next) => updateField("isShared", next)}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#ffffff"
              />
            </View>

            <View style={{ marginTop: spacing.md }}>
              <View style={styles.itemsHeader}>
                <AppText variant="cardTitle" weight="bold">
                  Planned Costs & Overrides ({form.items.length})
                </AppText>
                <TouchableOpacity
                  style={styles.addCustomBtn}
                  onPress={() => addDraftItem()}
                >
                  <Plus size={14} color={colors.primary} />
                  <AppText
                    variant="caption"
                    weight="semibold"
                    color="primary"
                    style={{ marginLeft: 3 }}
                  >
                    Add Item
                  </AppText>
                </TouchableOpacity>
              </View>

              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.presetRow}
              >
                {HOLIDAY_ITEM_PRESETS.map((preset) => (
                  <TouchableOpacity
                    key={preset.label}
                    style={[
                      styles.presetChip,
                      {
                        borderRadius: radius.full,
                        borderColor: colors.border,
                        backgroundColor: colors.surfaceMuted,
                      },
                    ]}
                    onPress={() =>
                      addDraftItem(preset.label, preset.itemKind, preset.replaces)
                    }
                  >
                    <AppText variant="label" weight="semibold" color="primary">
                      + {preset.label}
                    </AppText>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              {form.items.map((item, idx) => (
                <HolidayPlanItemRow
                  key={item.localId}
                  item={item}
                  index={idx}
                  categories={categories}
                  onChange={(updated) =>
                    updateField(
                      "items",
                      form.items.map((row) =>
                        row.localId === updated.localId ? updated : row,
                      ),
                    )
                  }
                  onRemove={() =>
                    updateField(
                      "items",
                      form.items.filter((row) => row.localId !== item.localId),
                    )
                  }
                />
              ))}
            </View>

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
                title={editingPlan ? "Save Plan" : "Create Plan"}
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
    maxHeight: "92%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
  },
  twoCol: {
    flexDirection: "row",
    gap: 8,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginTop: 6,
  },
  itemsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  addCustomBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  presetRow: {
    gap: 6,
    paddingBottom: 10,
  },
  presetChip: {
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
  },
  modalButtons: {
    flexDirection: "row",
  },
});
