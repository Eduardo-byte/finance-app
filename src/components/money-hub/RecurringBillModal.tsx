import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  TouchableOpacity,
  View,
} from "react-native";
import { X } from "lucide-react-native";
import { AccountRecord } from "../../services/accounts/accounts";
import {
  EventResponsibilityType,
  PlannedEventScope,
} from "../../services/calendar/calendar";
import { CategoryRecord } from "../../services/categories/categories";
import {
  RecurringFrequency,
  RecurringRecord,
  RecurringService,
} from "../../services/transactions/recurring";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import {
  getTodayLocalIso,
  validateAndBuildRecurringBillPayload,
} from "../../utils/calendarMetrics";
import { useAppTheme } from "../../theme";
import { AppButton } from "../ui/AppButton";
import { AppText } from "../ui/AppText";
import { ChipOptionGroup } from "../ui/ChipOptionGroup";
import { Input } from "../ui/Input";

interface RecurringBillModalProps {
  visible: boolean;
  editingBill: RecurringRecord | null;
  accounts: AccountRecord[];
  categories: CategoryRecord[];
  onClose: () => void;
  onSaved: () => void;
}

export const RecurringBillModal = ({
  visible,
  editingBill,
  accounts,
  categories,
  onClose,
  onSaved,
}: RecurringBillModalProps) => {
  const { colors, radius } = useAppTheme();

  const [note, setNote] = useState("");
  const [amount, setAmount] = useState("");
  const [frequency, setFrequency] = useState<RecurringFrequency>("monthly");
  const [nextRunDate, setNextRunDate] = useState(getTodayLocalIso());
  const [accountId, setAccountId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [isShared, setIsShared] = useState(false);
  const [responsibilityType, setResponsibilityType] =
    useState<EventResponsibilityType>("personal");
  const [scope, setScope] = useState<PlannedEventScope>("shared");
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setValidationError(null);
    if (editingBill) {
      setNote(editingBill.note || "");
      setAmount(
        editingBill.amount !== undefined && editingBill.amount !== null
          ? String(editingBill.amount)
          : "",
      );
      setFrequency(editingBill.frequency || "monthly");
      setNextRunDate(editingBill.next_run_date || getTodayLocalIso());
      setAccountId(editingBill.account_id || accounts[0]?.id || "");
      setCategoryId(editingBill.category_id || "");
      setIsShared(Boolean(editingBill.is_shared));
      setResponsibilityType(
        (editingBill.responsibility_type as EventResponsibilityType) ||
          "personal",
      );
      setScope((editingBill.scope as PlannedEventScope) || "shared");
    } else {
      setNote("");
      setAmount("");
      setFrequency("monthly");
      setNextRunDate(getTodayLocalIso());
      setAccountId(accounts[0]?.id || "");
      setCategoryId("");
      setIsShared(false);
      setResponsibilityType("personal");
      setScope("shared");
    }
  }, [visible, editingBill, accounts]);

  const handleSave = async () => {
    const result = validateAndBuildRecurringBillPayload({
      note,
      amount,
      frequency,
      next_run_date: nextRunDate,
      account_id: accountId,
      category_id: categoryId,
      is_shared: isShared,
      responsibility_type: responsibilityType,
      scope,
    });

    if (result.error || !result.payload) {
      setValidationError(result.error || "Please check your bill details.");
      return;
    }

    setValidationError(null);
    setIsSaving(true);
    try {
      if (editingBill) {
        await RecurringService.update({
          id: editingBill.id,
          ...result.payload,
        });
      } else {
        await RecurringService.create(result.payload);
      }
      useFinanceRefreshStore.getState().triggerRefresh();
      onSaved();
      onClose();
    } catch (error) {
      setValidationError(
        error instanceof Error && error.message
          ? error.message
          : "We couldn't save this recurring bill right now.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    if (!editingBill) return;
    Alert.alert(
      "Delete Recurring Bill",
      `Stop tracking "${editingBill.note || "this recurring bill"}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setIsSaving(true);
            try {
              await RecurringService.delete(editingBill.id);
              useFinanceRefreshStore.getState().triggerRefresh();
              onSaved();
              onClose();
            } catch (error) {
              Alert.alert(
                "Could not delete",
                error instanceof Error
                  ? error.message
                  : "Please try again in a moment.",
              );
            } finally {
              setIsSaving(false);
            }
          },
        },
      ],
    );
  };

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.header}>
            <AppText variant="sectionTitle" weight="bold">
              {editingBill ? "Edit Recurring Bill" : "New Recurring Bill"}
            </AppText>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Close recurring bill modal"
              onPress={onClose}
              style={styles.closeBtn}
            >
              <X size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {validationError ? (
              <View
                style={[
                  styles.errorBox,
                  {
                    backgroundColor: colors.danger + "14",
                    borderColor: colors.danger,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <AppText variant="caption" style={{ color: colors.danger }}>
                  {validationError}
                </AppText>
              </View>
            ) : null}

            <Input
              label="Bill Name"
              placeholder="e.g. Council Tax, Octopus Energy, Broadband"
              value={note}
              onChangeText={setNote}
            />

            <View style={styles.twoCol}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Amount (£)"
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  value={amount}
                  onChangeText={setAmount}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Next Due Date (YYYY-MM-DD)"
                  placeholder="2026-12-20"
                  value={nextRunDate}
                  onChangeText={setNextRunDate}
                />
              </View>
            </View>

            <ChipOptionGroup<RecurringFrequency>
              label="Billing Frequency"
              options={[
                { value: "weekly", label: "Weekly" },
                { value: "biweekly", label: "Biweekly" },
                { value: "monthly", label: "Monthly" },
                { value: "yearly", label: "Yearly" },
                { value: "daily", label: "Daily" },
              ]}
              selectedValue={frequency}
              onSelect={setFrequency}
            />

            <ChipOptionGroup<string>
              label="Linked Bank Account"
              options={accounts.map((acc) => ({
                value: acc.id,
                label: acc.name,
              }))}
              selectedValue={accountId}
              onSelect={setAccountId}
            />

            {categories.length > 0 ? (
              <ChipOptionGroup<string>
                label="Category (Optional)"
                options={[
                  { value: "", label: "None" },
                  ...categories.slice(0, 10).map((cat) => ({
                    value: cat.id,
                    label: cat.name,
                  })),
                ]}
                selectedValue={categoryId}
                onSelect={setCategoryId}
              />
            ) : null}

            <ChipOptionGroup<EventResponsibilityType>
              label="Couple Responsibility"
              options={[
                { value: "personal", label: "Personal" },
                { value: "agreed_responsibility", label: "Agreed Bill" },
                { value: "reimbursable_split", label: "Reimbursable" },
              ]}
              selectedValue={responsibilityType}
              onSelect={setResponsibilityType}
            />

            <ChipOptionGroup<PlannedEventScope>
              label="Visibility Scope"
              options={[
                { value: "shared", label: "Shared" },
                { value: "household", label: "Household" },
                { value: "private", label: "Private" },
              ]}
              selectedValue={scope}
              onSelect={setScope}
            />

            <View
              style={[
                styles.switchRow,
                { borderColor: colors.border, borderRadius: radius.md },
              ]}
            >
              <View style={{ flex: 1, paddingRight: 12 }}>
                <AppText variant="body" weight="semibold">
                  Shared Household Bill
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  Include this bill in Household calendar and Safe to Spend views.
                </AppText>
              </View>
              <Switch
                value={isShared}
                onValueChange={setIsShared}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>

            <View style={styles.footerButtons}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={onClose}
                style={{ flex: 1, marginRight: 8 }}
              />
              <AppButton
                title={editingBill ? "Save Changes" : "Save Bill"}
                onPress={handleSave}
                isLoading={isSaving}
                style={{ flex: 1 }}
              />
            </View>

            {editingBill ? (
              <AppButton
                title="Delete Bill"
                variant="danger"
                onPress={handleDelete}
                disabled={isSaving}
                style={{ marginTop: 10 }}
              />
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  sheet: {
    maxHeight: "90%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 20,
    paddingBottom: 34,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  closeBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  errorBox: { borderWidth: 1, padding: 10, marginBottom: 12 },
  twoCol: { flexDirection: "row", gap: 10 },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    padding: 12,
    marginTop: 14,
  },
  footerButtons: { flexDirection: "row", marginTop: 16 },
});
