import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from "react-native";
import { Trash2, X } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import {
  AccountInstitution,
  AccountPurpose,
  AccountRecord,
  AccountsService,
} from "../../services/accounts/accounts";
import {
  ACCOUNT_INSTITUTION_OPTIONS,
  ACCOUNT_PURPOSE_OPTIONS,
  inferAccountPurpose,
  isAccountSpendable,
} from "../../utils/accountMetrics";
import { dedupeAccountTypeNames } from "../../utils/dedupeOptions";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";
import { ChipOptionGroup } from "../ui/ChipOptionGroup";

interface AccountFormModalProps {
  visible: boolean;
  editingAccount: AccountRecord | null;
  accountTypes: { name: string }[];
  onClose: () => void;
  onSaved: () => void;
}

export const AccountFormModal = ({
  visible,
  editingAccount,
  accountTypes,
  onClose,
  onSaved,
}: AccountFormModalProps) => {
  const { colors, spacing } = useAppTheme();

  const [name, setName] = useState("");
  const [purpose, setPurpose] = useState<AccountPurpose>("spending");
  const [accountType, setAccountType] = useState("bank");
  const [institution, setInstitution] = useState<AccountInstitution>("hsbc");
  const [balanceText, setBalanceText] = useState("");
  const [includedInSafeToSpend, setIncludedInSafeToSpend] = useState(true);
  const [isJoint, setIsJoint] = useState(false);
  const [creditLimitText, setCreditLimitText] = useState("");
  const [overdraftLimitText, setOverdraftLimitText] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const isSavingRef = useRef(false);

  useEffect(() => {
    if (!visible) return;
    setName(editingAccount?.name ?? "");
    setPurpose(inferAccountPurpose(editingAccount));
    setAccountType(editingAccount?.type || "bank");
    setInstitution(
      (editingAccount?.institution as AccountInstitution) || "other",
    );
    setBalanceText(
      editingAccount?.balance !== undefined
        ? String(editingAccount.balance)
        : "",
    );
    setIncludedInSafeToSpend(
      editingAccount ? isAccountSpendable(editingAccount) : true,
    );
    setIsJoint(Boolean(editingAccount?.is_joint));
    setCreditLimitText(
      editingAccount?.credit_limit_minor
        ? (editingAccount.credit_limit_minor / 100).toFixed(2)
        : "",
    );
    setOverdraftLimitText(
      editingAccount?.overdraft_limit_minor
        ? (editingAccount.overdraft_limit_minor / 100).toFixed(2)
        : "",
    );
    setErrorMessage(null);
    setIsSaving(false);
    isSavingRef.current = false;
  }, [visible, editingAccount]);

  const handleSelectPurpose = (nextPurpose: AccountPurpose) => {
    setPurpose(nextPurpose);
    const meta = ACCOUNT_PURPOSE_OPTIONS.find(
      (item) => item.value === nextPurpose,
    );
    if (meta) {
      setIncludedInSafeToSpend(meta.defaultSpendable);
      setAccountType(meta.defaultType);
    }
    setErrorMessage(null);
  };

  const handleSave = async () => {
    if (isSavingRef.current) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      setErrorMessage("Enter an account name.");
      return;
    }

    const parsedBalance =
      balanceText.trim() === ""
        ? 0
        : Number(balanceText.trim().replace(/,/g, ""));
    if (!Number.isFinite(parsedBalance)) {
      setErrorMessage("Enter a valid GBP balance.");
      return;
    }

    let creditLimitMinor = 0;
    if (purpose === "credit_card" && creditLimitText.trim() !== "") {
      const parsed = Number(creditLimitText.trim().replace(/,/g, ""));
      if (!Number.isFinite(parsed) || parsed < 0) {
        setErrorMessage("Credit limit must be £0 or higher.");
        return;
      }
      creditLimitMinor = Math.round(parsed * 100);
    }

    let overdraftLimitMinor = 0;
    if (purpose === "spending" && overdraftLimitText.trim() !== "") {
      const parsed = Number(overdraftLimitText.trim().replace(/,/g, ""));
      if (!Number.isFinite(parsed) || parsed < 0) {
        setErrorMessage("Overdraft limit must be £0 or higher.");
        return;
      }
      overdraftLimitMinor = Math.round(parsed * 100);
    }

    isSavingRef.current = true;
    setIsSaving(true);
    setErrorMessage(null);

    try {
      const payload = {
        id: editingAccount?.id,
        name: trimmedName,
        type: accountType,
        balance: Number(parsedBalance.toFixed(2)),
        is_joint: isJoint,
        account_purpose: purpose,
        included_in_safe_to_spend:
          purpose === "credit_card" ? false : includedInSafeToSpend,
        institution,
        credit_limit_minor: creditLimitMinor,
        overdraft_limit_minor: overdraftLimitMinor,
      };

      if (editingAccount) {
        await AccountsService.update(payload);
      } else {
        await AccountsService.create(payload);
      }
      useFinanceRefreshStore.getState().triggerRefresh("accounts");
      onSaved();
      onClose();
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't save this account. Please try again.";
      setErrorMessage(message);
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  };

  const handleDelete = () => {
    if (!editingAccount || isSavingRef.current) return;
    Alert.alert(
      "Delete account",
      `Delete "${editingAccount.name}"? This will remove the account from your hub.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            isSavingRef.current = true;
            setIsSaving(true);
            try {
              await AccountsService.delete({ id: editingAccount.id });
              useFinanceRefreshStore.getState().triggerRefresh("accounts");
              onSaved();
              onClose();
            } catch (error) {
              const message =
                error instanceof Error && error.message
                  ? error.message
                  : "We couldn't delete this account.";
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

  const typeOptions = dedupeAccountTypeNames(accountTypes).map((typeName) => ({
    value: typeName,
    label: typeName,
  }));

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
              {editingAccount ? "Edit Account" : "New Account"}
            </AppText>
            <View style={styles.headerActions}>
              {editingAccount ? (
                <TouchableOpacity
                  onPress={handleDelete}
                  disabled={isSaving}
                  style={{ padding: 4, marginRight: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel="Delete account"
                >
                  <Trash2 color={colors.danger} size={20} />
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity
                onPress={onClose}
                disabled={isSaving}
                style={{ padding: 4 }}
                accessibilityRole="button"
                accessibilityLabel="Close account modal"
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
              label="Account Name"
              placeholder="e.g. HSBC Main Current"
              value={name}
              onChangeText={(text) => {
                setName(text);
                setErrorMessage(null);
              }}
            />

            <Input
              label="Current Balance (£)"
              placeholder="0.00"
              keyboardType="numbers-and-punctuation"
              value={balanceText}
              onChangeText={(text) => {
                setBalanceText(text);
                setErrorMessage(null);
              }}
            />

            <ChipOptionGroup
              label="Account Purpose"
              options={ACCOUNT_PURPOSE_OPTIONS}
              selectedValue={purpose}
              onSelect={handleSelectPurpose}
            />

            <ChipOptionGroup
              label="Bank / Institution"
              options={ACCOUNT_INSTITUTION_OPTIONS}
              selectedValue={institution}
              onSelect={setInstitution}
            />

            {purpose === "credit_card" ? (
              <Input
                label="Credit Limit (£)"
                placeholder="e.g. 5000"
                keyboardType="decimal-pad"
                value={creditLimitText}
                onChangeText={(text) => {
                  setCreditLimitText(text);
                  setErrorMessage(null);
                }}
                containerStyle={{ marginTop: spacing.md }}
              />
            ) : null}

            {purpose === "spending" ? (
              <Input
                label="Agreed Overdraft Limit (£, optional)"
                placeholder="e.g. 500"
                keyboardType="decimal-pad"
                value={overdraftLimitText}
                onChangeText={(text) => {
                  setOverdraftLimitText(text);
                  setErrorMessage(null);
                }}
                containerStyle={{ marginTop: spacing.md }}
              />
            ) : null}

            <View
              style={[
                styles.switchRow,
                { borderTopColor: colors.border, marginTop: spacing.md },
              ]}
            >
              <View style={{ flex: 1, paddingRight: spacing.sm }}>
                <AppText variant="body" weight="semibold">
                  Include in Safe to Spend
                </AppText>
                <AppText
                  variant="caption"
                  color="textSecondary"
                  style={{ marginTop: 2 }}
                >
                  {purpose === "credit_card"
                    ? "Credit cards are never counted as spendable cash."
                    : "Turn off to ring-fence savings or emergency cash from Safe to Spend."}
                </AppText>
              </View>
              <Switch
                value={purpose === "credit_card" ? false : includedInSafeToSpend}
                disabled={purpose === "credit_card"}
                onValueChange={setIncludedInSafeToSpend}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#ffffff"
              />
            </View>

            <View style={[styles.switchRow, { borderTopColor: colors.border }]}>
              <View style={{ flex: 1, paddingRight: spacing.sm }}>
                <AppText variant="body" weight="semibold">
                  Joint Account (50/50)
                </AppText>
                <AppText
                  variant="caption"
                  color="textSecondary"
                  style={{ marginTop: 2 }}
                >
                  Shared equally with your linked partner in Household and
                  Personal Safe-to-Spend views.
                </AppText>
              </View>
              <Switch
                value={isJoint}
                onValueChange={setIsJoint}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#ffffff"
              />
            </View>

            <ChipOptionGroup
              label="Account Type Label"
              options={typeOptions}
              selectedValue={accountType}
              onSelect={setAccountType}
              capitalize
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
                title={editingAccount ? "Update Account" : "Create Account"}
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
    maxHeight: "90%",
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
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    borderTopWidth: 1,
  },
  modalButtons: {
    flexDirection: "row",
  },
});
