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
import { Trash2, X } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import {
  SavingGoalRecord,
  SavingGoalType,
  SavingsService,
} from "../../services/savings/savings";
import { AccountRecord } from "../../services/accounts/accounts";
import {
  buildInitialSavingGoalForm,
  SAVING_GOAL_COLORS,
  SAVING_GOAL_TYPE_OPTIONS,
  SAVING_PRIORITY_OPTIONS,
  SavingGoalFormState,
  validateAndBuildSavingGoalPayload,
} from "../../utils/savingsMetrics";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";
import { ChipOptionGroup } from "../ui/ChipOptionGroup";

interface SavingGoalModalProps {
  visible: boolean;
  editingGoal: SavingGoalRecord | null;
  accounts: AccountRecord[];
  onClose: () => void;
  onSaved: () => void;
}

export const SavingGoalModal = ({
  visible,
  editingGoal,
  accounts,
  onClose,
  onSaved,
}: SavingGoalModalProps) => {
  const { colors, spacing, radius } = useAppTheme();

  const [form, setForm] = useState<SavingGoalFormState>(() =>
    buildInitialSavingGoalForm(editingGoal),
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isSavingRef = useRef(false);

  useEffect(() => {
    if (!visible) return;
    setForm(buildInitialSavingGoalForm(editingGoal));
    setErrorMessage(null);
    setIsSaving(false);
    isSavingRef.current = false;
  }, [visible, editingGoal]);

  const updateField = <K extends keyof SavingGoalFormState>(
    key: K,
    value: SavingGoalFormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrorMessage(null);
  };

  const handleSelectGoalType = (nextType: SavingGoalType) => {
    const option = SAVING_GOAL_TYPE_OPTIONS.find(
      (item) => item.value === nextType,
    );
    setForm((prev) => ({
      ...prev,
      goalType: nextType,
      isProtected:
        !editingGoal && option ? option.defaultProtected : prev.isProtected,
    }));
    setErrorMessage(null);
  };

  const handleSave = async () => {
    if (isSavingRef.current) return;

    const result = validateAndBuildSavingGoalPayload(form, editingGoal?.id);
    if (!result.ok) {
      setErrorMessage(result.error);
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);
    setErrorMessage(null);

    try {
      if (editingGoal) {
        await SavingsService.update(result.payload);
      } else {
        await SavingsService.create(result.payload);
      }
      useFinanceRefreshStore.getState().triggerRefresh("savings");
      onSaved();
      onClose();
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't save this savings goal. Please try again.";
      setErrorMessage(message);
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    if (!editingGoal || isSavingRef.current) return;
    Alert.alert("Delete savings goal", `Delete "${editingGoal.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          isSavingRef.current = true;
          setIsSaving(true);
          try {
            await SavingsService.delete({ id: editingGoal.id });
            useFinanceRefreshStore.getState().triggerRefresh("savings");
            onSaved();
            onClose();
          } catch (error) {
            const message =
              error instanceof Error && error.message
                ? error.message
                : "We couldn't delete this savings goal.";
            setErrorMessage(message);
          } finally {
            isSavingRef.current = false;
            setIsSaving(false);
          }
        },
      },
    ]);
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
              {editingGoal ? "Edit Savings Goal" : "New Savings Goal"}
            </AppText>
            <View style={styles.headerActions}>
              {editingGoal ? (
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
              label="Goal Name"
              placeholder="e.g. Emergency Fund or Portugal Holiday"
              value={form.name}
              onChangeText={(text) => updateField("name", text)}
            />

            <View style={styles.twoCol}>
              <Input
                label="Target (£)"
                placeholder="5000.00"
                keyboardType="decimal-pad"
                value={form.targetText}
                onChangeText={(text) => updateField("targetText", text)}
                containerStyle={{ flex: 1 }}
              />
              <Input
                label="Current Saved (£)"
                placeholder="0.00"
                keyboardType="decimal-pad"
                value={form.currentText}
                onChangeText={(text) => updateField("currentText", text)}
                containerStyle={{ flex: 1 }}
              />
            </View>

            <View style={styles.twoCol}>
              <Input
                label="Monthly Target (£)"
                placeholder="e.g. 250"
                keyboardType="decimal-pad"
                value={form.monthlyText}
                onChangeText={(text) => updateField("monthlyText", text)}
                containerStyle={{ flex: 1 }}
              />
              <Input
                label="Target Date"
                placeholder="YYYY-MM-DD"
                value={form.targetDate}
                onChangeText={(text) => updateField("targetDate", text)}
                containerStyle={{ flex: 1 }}
              />
            </View>

            <ChipOptionGroup
              label="Goal Type"
              options={SAVING_GOAL_TYPE_OPTIONS}
              selectedValue={form.goalType}
              onSelect={handleSelectGoalType}
            />

            <ChipOptionGroup
              label="Priority"
              options={SAVING_PRIORITY_OPTIONS}
              selectedValue={form.priority}
              onSelect={(val) => updateField("priority", val)}
            />

            {accounts.length > 0 && (
              <View style={{ marginTop: spacing.md }}>
                <AppText
                  variant="label"
                  weight="semibold"
                  color="textSecondary"
                  style={{ marginBottom: 6 }}
                >
                  Linked Savings Account (optional)
                </AppText>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.chipRow}
                >
                  <TouchableOpacity
                    style={[
                      styles.chip,
                      {
                        borderRadius: radius.full,
                        borderColor:
                          form.linkedAccountId === null
                            ? colors.primary
                            : colors.border,
                        backgroundColor:
                          form.linkedAccountId === null
                            ? colors.primary
                            : colors.surfaceMuted,
                      },
                    ]}
                    onPress={() => updateField("linkedAccountId", null)}
                  >
                    <AppText
                      variant="caption"
                      weight="semibold"
                      color={
                        form.linkedAccountId === null ? "white" : "textPrimary"
                      }
                    >
                      Not linked
                    </AppText>
                  </TouchableOpacity>
                  {accounts.map((account) => {
                    const selected = form.linkedAccountId === account.id;
                    return (
                      <TouchableOpacity
                        key={account.id}
                        style={[
                          styles.chip,
                          {
                            borderRadius: radius.full,
                            borderColor: selected
                              ? colors.primary
                              : colors.border,
                            backgroundColor: selected
                              ? colors.primary
                              : colors.surfaceMuted,
                          },
                        ]}
                        onPress={() =>
                          updateField("linkedAccountId", account.id)
                        }
                      >
                        <AppText
                          variant="caption"
                          weight="semibold"
                          color={selected ? "white" : "textPrimary"}
                        >
                          {account.name}
                        </AppText>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </View>
            )}

            <View
              style={[
                styles.switchRow,
                { borderTopColor: colors.border, marginTop: spacing.md },
              ]}
            >
              <View style={{ flex: 1, paddingRight: spacing.sm }}>
                <AppText variant="body" weight="semibold">
                  Protected Goal
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  Count toward your protected emergency / ring-fenced bucket.
                </AppText>
              </View>
              <Switch
                value={form.isProtected}
                onValueChange={(val) => updateField("isProtected", val)}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#ffffff"
              />
            </View>

            <View style={[styles.switchRow, { borderTopColor: colors.border }]}>
              <View style={{ flex: 1, paddingRight: spacing.sm }}>
                <AppText variant="body" weight="semibold">
                  Shared Household Goal
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  Visible in Household savings resilience views.
                </AppText>
              </View>
              <Switch
                value={form.isShared}
                onValueChange={(val) => updateField("isShared", val)}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#ffffff"
              />
            </View>

            <View style={{ marginTop: spacing.sm }}>
              <AppText
                variant="label"
                weight="semibold"
                color="textSecondary"
                style={{ marginBottom: 8 }}
              >
                Accent Colour
              </AppText>
              <View style={styles.colorRow}>
                {SAVING_GOAL_COLORS.map((swatch) => (
                  <TouchableOpacity
                    key={swatch}
                    style={[
                      styles.colorSelect,
                      {
                        backgroundColor: swatch,
                        borderColor:
                          form.color === swatch
                            ? colors.textPrimary
                            : "transparent",
                      },
                    ]}
                    onPress={() => updateField("color", swatch)}
                  />
                ))}
              </View>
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
                title={editingGoal ? "Update Goal" : "Create Goal"}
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
  chipRow: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  colorRow: {
    flexDirection: "row",
    gap: 12,
  },
  colorSelect: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 2,
  },
  modalButtons: {
    flexDirection: "row",
  },
});
