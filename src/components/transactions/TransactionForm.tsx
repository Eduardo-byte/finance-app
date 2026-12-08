import React, { useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Platform,
} from "react-native";
import DateTimePicker from "@react-native-community/datetimepicker";
import { AlertCircle, Calendar, Trash2, X } from "lucide-react-native";
import { Input } from "../ui/Input";
import { AppButton } from "../ui/AppButton";
import { AppText } from "../ui/AppText";
import { ChipOptionGroup } from "../ui/ChipOptionGroup";
import { TransactionRecord } from "../../services/transactions/transactions";
import {
  TRANSACTION_SCOPE_OPTIONS,
  TRANSACTION_STATUS_OPTIONS,
  TRANSACTION_TYPE_OPTIONS,
  formatDisplayDate,
} from "../../utils/transactionFormatting";
import { useTransactionForm } from "../../hooks/useTransactionForm";
import { useAppTheme } from "../../theme";
import { TransferFields } from "./TransferFields";
import { AccountCategoryPickers } from "./AccountCategoryPickers";
import { CoupleSplitSelector } from "./CoupleSplitSelector";

interface TransactionFormProps {
  isVisible: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: TransactionRecord | null;
}

export const TransactionForm = ({
  isVisible,
  onClose,
  onSuccess,
  initialData,
}: TransactionFormProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const form = useTransactionForm({ isVisible, initialData, onClose, onSuccess });
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    if (form.formError) {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    }
  }, [form.formError]);

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderTopLeftRadius: radius.xl,
              borderTopRightRadius: radius.xl,
              padding: spacing.lg,
            },
          ]}
        >
          <View style={styles.header}>
            <TouchableOpacity
              onPress={onClose}
              style={styles.iconAction}
              accessibilityLabel="Close transaction form"
            >
              <X size={20} color={colors.textSecondary} />
            </TouchableOpacity>
            <AppText variant="sectionTitle" weight="bold">
              {initialData ? "Edit Transaction" : "New Transaction"}
            </AppText>
            {initialData ? (
              <TouchableOpacity
                onPress={form.handleDelete}
                style={styles.iconAction}
                accessibilityLabel="Delete transaction"
              >
                <Trash2 size={20} color={colors.danger} />
              </TouchableOpacity>
            ) : (
              <View style={styles.iconAction} />
            )}
          </View>

          <ScrollView
            ref={scrollViewRef}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: spacing.lg }}
          >
            {form.formError ? (
              <View
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.danger,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <AlertCircle size={16} color={colors.danger} />
                <AppText
                  variant="caption"
                  weight="semibold"
                  color="danger"
                  style={{ flex: 1 }}
                >
                  {form.formError}
                </AppText>
              </View>
            ) : null}

            <View
              style={[
                styles.typeBar,
                { backgroundColor: colors.surfaceMuted, borderRadius: radius.md },
              ]}
            >
              {TRANSACTION_TYPE_OPTIONS.map((option) => {
                const isSelected = form.type === option.value;
                return (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.typePill,
                      {
                        borderRadius: radius.sm,
                        backgroundColor: isSelected
                          ? colors.primary
                          : "transparent",
                      },
                    ]}
                    onPress={() => form.handleSelectType(option.value)}
                    activeOpacity={0.75}
                  >
                    <AppText
                      variant="caption"
                      weight="semibold"
                      color={isSelected ? "white" : "textSecondary"}
                    >
                      {option.label}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Input
              label="Amount (£)"
              placeholder="0.00"
              keyboardType="decimal-pad"
              value={form.amountText}
              onChangeText={form.setAmountText}
            />

            <Input
              label="Note"
              placeholder={
                form.type === "transfer"
                  ? "e.g. Monthly savings top-up"
                  : "What was this for?"
              }
              value={form.note}
              onChangeText={form.setNote}
            />

            <View style={{ marginTop: spacing.sm }}>
              <AppText
                variant="label"
                weight="semibold"
                color="textSecondary"
                style={{ marginBottom: 6 }}
              >
                Date
              </AppText>
              <TouchableOpacity
                style={[
                  styles.dateButton,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: radius.md,
                  },
                ]}
                onPress={() => form.setShowDatePicker(true)}
                activeOpacity={0.75}
              >
                <Calendar size={18} color={colors.textSecondary} />
                <AppText variant="body" color="textPrimary">
                  {formatDisplayDate(form.date)}
                </AppText>
              </TouchableOpacity>
              {form.showDatePicker ? (
                <DateTimePicker
                  value={form.date}
                  mode="date"
                  display={Platform.OS === "ios" ? "spinner" : "default"}
                  onChange={form.handleDateChange}
                />
              ) : null}
            </View>

            <ChipOptionGroup
              label="Status"
              options={TRANSACTION_STATUS_OPTIONS}
              selectedValue={form.status}
              onSelect={form.setStatus}
            />

            <ChipOptionGroup
              label="Privacy Scope"
              options={TRANSACTION_SCOPE_OPTIONS}
              selectedValue={form.scope}
              onSelect={form.handleSelectScope}
            />

            {form.type === "transfer" ? (
              <TransferFields
                accounts={form.accounts}
                fromAccountId={form.selectedAccountId}
                toAccountId={form.transferToAccountId}
                onSelectFromAccount={form.handleSelectAccount}
                onSelectToAccount={form.setTransferToAccountId}
              />
            ) : (
              <>
                <AccountCategoryPickers
                  type={form.type}
                  accounts={form.accounts}
                  selectedAccountId={form.selectedAccountId}
                  onSelectAccount={form.handleSelectAccount}
                  categories={form.categories}
                  selectedCategoryId={form.selectedCategoryId}
                  onSelectCategory={form.setSelectedCategoryId}
                  isAddingCategory={form.isAddingCategory}
                  newCategoryName={form.newCategoryName}
                  onToggleAddCategory={form.toggleAddCategory}
                  onChangeNewCategoryName={form.setNewCategoryName}
                  onCreateCategory={form.handleCreateCategory}
                  natures={form.natures}
                  selectedNature={form.selectedNature}
                  onSelectNature={form.setSelectedNature}
                  isAddingNature={form.isAddingNature}
                  newNatureName={form.newNatureName}
                  onToggleAddNature={form.toggleAddNature}
                  onChangeNewNatureName={form.setNewNatureName}
                  onCreateNature={form.handleCreateNature}
                  isSavingOption={form.isSavingOption}
                />

                {form.type === "expense" || form.type === "refund" ? (
                  <CoupleSplitSelector
                    scope={form.scope}
                    amountText={form.amountText}
                    partnerId={form.partner?.id ?? null}
                    partnerName={form.partner?.displayName ?? null}
                    responsibilityType={form.responsibilityType}
                    payerRole={form.payerRole}
                    allocationMode={form.allocationMode}
                    customMyShareText={form.customMyShareText}
                    isEditing={Boolean(initialData)}
                    hasEditedSplit={form.hasEditedSplit}
                    onChangeResponsibility={form.handleSelectResponsibility}
                    onChangePayerRole={form.setPayerRole}
                    onChangeAllocationMode={form.setAllocationMode}
                    onChangeCustomMyShare={form.setCustomMyShareText}
                    onSwitchToShared={() => form.handleSelectScope("shared")}
                  />
                ) : null}
              </>
            )}

            <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
              <AppButton
                title={initialData ? "Save Changes" : "Save Transaction"}
                onPress={form.handleSubmit}
                isLoading={form.isSubmitting}
              />
              <AppButton title="Cancel" onPress={onClose} variant="outline" />
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  sheet: {
    maxHeight: "92%",
    borderTopWidth: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  iconAction: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderWidth: 1,
    marginBottom: 12,
  },
  typeBar: {
    flexDirection: "row",
    padding: 4,
    marginBottom: 8,
  },
  typePill: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 40,
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderWidth: 1,
    minHeight: 46,
  },
});
