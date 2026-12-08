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
  IncomeFrequency,
  IncomeSourceRecord,
  IncomeSourcesService,
  PaydayWeekendAdjustment,
} from "../../services/income/incomeSources";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import { validateAndBuildIncomeSourcePayload } from "../../utils/calendarMetrics";
import { useAppTheme } from "../../theme";
import { AppButton } from "../ui/AppButton";
import { AppText } from "../ui/AppText";
import { ChipOptionGroup } from "../ui/ChipOptionGroup";
import { Input } from "../ui/Input";

interface IncomeSourceModalProps {
  visible: boolean;
  editingSource: IncomeSourceRecord | null;
  accounts: AccountRecord[];
  onClose: () => void;
  onSaved: () => void;
}

export const IncomeSourceModal = ({
  visible,
  editingSource,
  accounts,
  onClose,
  onSaved,
}: IncomeSourceModalProps) => {
  const { colors, radius } = useAppTheme();

  const [name, setName] = useState("");
  const [expectedAmount, setExpectedAmount] = useState("");
  const [frequency, setFrequency] = useState<IncomeFrequency>("monthly");
  const [paydayDay, setPaydayDay] = useState("25");
  const [weekendAdjustment, setWeekendAdjustment] =
    useState<PaydayWeekendAdjustment>("previous_working_day");
  const [nextExpectedDate, setNextExpectedDate] = useState("");
  const [accountId, setAccountId] = useState("");
  const [isPrimary, setIsPrimary] = useState(false);
  const [isHouseholdVisible, setIsHouseholdVisible] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!visible) return;
    setValidationError(null);
    if (editingSource) {
      setName(editingSource.name || "");
      setExpectedAmount(
        editingSource.expected_amount !== undefined &&
          editingSource.expected_amount !== null
          ? String(editingSource.expected_amount)
          : "",
      );
      setFrequency(editingSource.frequency || "monthly");
      setPaydayDay(String(editingSource.payday_day ?? 25));
      setWeekendAdjustment(editingSource.weekend_adjustment || "none");
      setNextExpectedDate(editingSource.next_expected_date || "");
      setAccountId(editingSource.account_id || "");
      setIsPrimary(Boolean(editingSource.is_primary));
      setIsHouseholdVisible(Boolean(editingSource.is_household_visible));
    } else {
      setName("");
      setExpectedAmount("");
      setFrequency("monthly");
      setPaydayDay("25");
      setWeekendAdjustment("previous_working_day");
      setNextExpectedDate("");
      setAccountId(accounts[0]?.id || "");
      setIsPrimary(false);
      setIsHouseholdVisible(false);
    }
  }, [visible, editingSource, accounts]);

  const handleSave = async () => {
    const result = validateAndBuildIncomeSourcePayload({
      name,
      expected_amount: expectedAmount,
      frequency,
      payday_day: paydayDay,
      weekend_adjustment: weekendAdjustment,
      next_expected_date: nextExpectedDate,
      account_id: accountId,
      is_primary: isPrimary,
      is_household_visible: isHouseholdVisible,
      is_active: true,
    });

    if (result.error || !result.payload) {
      setValidationError(result.error || "Please check your income details.");
      return;
    }

    setValidationError(null);
    setIsSaving(true);
    try {
      if (editingSource) {
        await IncomeSourcesService.update({
          id: editingSource.id,
          ...result.payload,
        });
      } else {
        await IncomeSourcesService.create(result.payload);
      }
      useFinanceRefreshStore.getState().triggerRefresh();
      onSaved();
      onClose();
    } catch (error) {
      setValidationError(
        error instanceof Error && error.message
          ? error.message
          : "We couldn't save this income source right now.",
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    if (!editingSource) return;
    Alert.alert(
      "Delete Income Source",
      `Remove "${editingSource.name}" from your expected income schedule?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setIsSaving(true);
            try {
              await IncomeSourcesService.delete(editingSource.id);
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
              {editingSource ? "Edit Income Source" : "New Income Source"}
            </AppText>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="Close income source modal"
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
              label="Income Name"
              placeholder="e.g. Monthly Salary, Freelance Retainer"
              value={name}
              onChangeText={setName}
            />

            <View style={styles.twoCol}>
              <View style={{ flex: 1 }}>
                <Input
                  label="Expected Amount (£)"
                  placeholder="0.00"
                  keyboardType="decimal-pad"
                  value={expectedAmount}
                  onChangeText={setExpectedAmount}
                />
              </View>
              <View style={{ flex: 1 }}>
                <Input
                  label="Payday Day (1–31)"
                  placeholder="25"
                  keyboardType="number-pad"
                  value={paydayDay}
                  onChangeText={setPaydayDay}
                />
              </View>
            </View>

            <Input
              label="Next Expected Date Override (Optional, YYYY-MM-DD)"
              placeholder="Leave blank to calculate automatically"
              value={nextExpectedDate}
              onChangeText={setNextExpectedDate}
            />

            <ChipOptionGroup<IncomeFrequency>
              label="Pay Frequency"
              options={[
                { value: "monthly", label: "Monthly" },
                { value: "biweekly", label: "Biweekly" },
                { value: "weekly", label: "Weekly" },
                { value: "yearly", label: "Yearly" },
              ]}
              selectedValue={frequency}
              onSelect={setFrequency}
            />

            <ChipOptionGroup<PaydayWeekendAdjustment>
              label="Weekend & UK Bank Holiday Shift"
              options={[
                { value: "previous_working_day", label: "Earlier working day" },
                { value: "next_working_day", label: "Next working day" },
                { value: "none", label: "Exact date" },
              ]}
              selectedValue={weekendAdjustment}
              onSelect={setWeekendAdjustment}
            />

            {accounts.length > 0 ? (
              <ChipOptionGroup<string>
                label="Receiving Account"
                options={[
                  { value: "", label: "Not linked" },
                  ...accounts.map((acc) => ({ value: acc.id, label: acc.name })),
                ]}
                selectedValue={accountId}
                onSelect={setAccountId}
              />
            ) : null}

            <View
              style={[
                styles.switchRow,
                { borderColor: colors.border, borderRadius: radius.md },
              ]}
            >
              <View style={{ flex: 1, paddingRight: 12 }}>
                <AppText variant="body" weight="semibold">
                  Primary Salary
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  Anchor your payday-to-payday cycle on this income date.
                </AppText>
              </View>
              <Switch
                value={isPrimary}
                onValueChange={setIsPrimary}
                trackColor={{ false: colors.border, true: colors.primary }}
              />
            </View>

            <View
              style={[
                styles.switchRow,
                { borderColor: colors.border, borderRadius: radius.md },
              ]}
            >
              <View style={{ flex: 1, paddingRight: 12 }}>
                <AppText variant="body" weight="semibold">
                  Include in Household View
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  Keep off to stay strictly private in Personal view only.
                </AppText>
              </View>
              <Switch
                value={isHouseholdVisible}
                onValueChange={setIsHouseholdVisible}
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
                title={editingSource ? "Save Changes" : "Add Income"}
                onPress={handleSave}
                isLoading={isSaving}
                style={{ flex: 1 }}
              />
            </View>

            {editingSource ? (
              <AppButton
                title="Delete Income Source"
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
    marginTop: 12,
  },
  footerButtons: { flexDirection: "row", marginTop: 16 },
});
