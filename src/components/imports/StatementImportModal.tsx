import React, { useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  Modal,
  TouchableOpacity,
  ScrollView,
  Switch,
} from "react-native";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  X,
} from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { ChipOptionGroup } from "../ui/ChipOptionGroup";
import { useStatementImport } from "../../hooks/useStatementImport";
import {
  IMPORT_ROW_FILTER_OPTIONS,
  IMPORT_SCOPE_OPTIONS,
} from "../../utils/statementImportFormatting";
import { StatementUploadStep } from "./StatementUploadStep";
import { ReconciliationBanner } from "./ReconciliationBanner";
import { ImportRowEditorCard } from "./ImportRowEditorCard";

interface StatementImportModalProps {
  visible: boolean;
  initialAccountId?: string | null;
  onClose: () => void;
  onImported?: () => void;
}

export const StatementImportModal = ({
  visible,
  initialAccountId,
  onClose,
  onImported,
}: StatementImportModalProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const scrollViewRef = useRef<ScrollView>(null);
  const state = useStatementImport({
    visible,
    initialAccountId,
    onClose,
    onImported,
  });

  useEffect(() => {
    if (state.errorMessage) {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    }
  }, [state.errorMessage]);

  const title =
    state.step === "confirmed"
      ? "Import Complete"
      : state.step === "review"
        ? "Review Statement"
        : "Import Bank Statement";

  const isAlreadyConfirmed = state.detail?.import.status === "confirmed";

  return (
    <Modal
      visible={visible}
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
            {state.step === "review" ? (
              <TouchableOpacity
                onPress={() => state.setStep("upload")}
                style={styles.iconAction}
                accessibilityLabel="Back to upload"
              >
                <ArrowLeft size={20} color={colors.textSecondary} />
              </TouchableOpacity>
            ) : (
              <View style={styles.iconAction} />
            )}
            <AppText variant="sectionTitle" weight="bold">
              {title}
            </AppText>
            <TouchableOpacity
              onPress={onClose}
              style={styles.iconAction}
              accessibilityLabel="Close statement import"
            >
              <X size={20} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            ref={scrollViewRef}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingBottom: spacing.lg }}
          >
            {state.errorMessage ? (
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
                  {state.errorMessage}
                </AppText>
              </View>
            ) : null}

            {state.step === "upload" ? (
              <StatementUploadStep
                accounts={state.accounts}
                selectedAccountId={state.selectedAccountId}
                institution={state.institution}
                uploadMode={state.uploadMode}
                pickedFileName={state.pickedFileName}
                pickedFileSize={state.pickedFileSize}
                pickedFileFormat={state.pickedFileFormat}
                pastedCsvText={state.pastedCsvText}
                recentImports={state.recentImports}
                isParsing={state.isParsing}
                isDeletingDraft={state.isDeletingDraft}
                onSelectAccount={state.handleSelectAccount}
                onSelectInstitution={state.setInstitution}
                onChangeUploadMode={state.setUploadMode}
                onPickDocument={state.handlePickDocument}
                onChangePastedCsv={state.setPastedCsvText}
                onParseStatement={state.handleParseStatement}
                onOpenExistingImport={state.handleOpenExistingImport}
                onDeleteImport={(id) => state.handleDeleteImport(id, false)}
              />
            ) : state.step === "review" && state.detail ? (
              <View style={{ gap: spacing.md }}>
                <ReconciliationBanner
                  importRecord={state.detail.import}
                  reconciliation={state.detail.reconciliation}
                  warnings={state.detail.warnings}
                  alreadyImported={state.detail.alreadyImported}
                />

                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.filterChips}
                >
                  {IMPORT_ROW_FILTER_OPTIONS.map((option) => {
                    const selected = state.rowFilter === option.value;
                    const count =
                      option.value === "all"
                        ? state.detail!.rows.length
                        : state.detail!.rows.filter(
                            (row) => row.row_status === option.value,
                          ).length;
                    return (
                      <TouchableOpacity
                        key={option.value}
                        style={[
                          styles.filterChip,
                          {
                            backgroundColor: selected
                              ? colors.primary
                              : colors.surfaceMuted,
                            borderColor: selected
                              ? colors.primary
                              : colors.border,
                          },
                        ]}
                        onPress={() => state.setRowFilter(option.value)}
                      >
                        <AppText
                          variant="caption"
                          weight="semibold"
                          color={selected ? "white" : "textSecondary"}
                        >
                          {option.label} ({count})
                        </AppText>
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>

                <View>
                  {state.filteredRows.length > 0 ? (
                    state.filteredRows.map((row) => (
                      <ImportRowEditorCard
                        key={row.id}
                        row={row}
                        sourceAccountId={state.detail!.import.account_id}
                        accounts={state.accounts}
                        categories={state.categories}
                        debts={state.debts}
                        isExpanded={state.expandedRowId === row.id}
                        isSaving={state.savingRowId === row.id}
                        isLocked={isAlreadyConfirmed}
                        onToggleExpand={() =>
                          state.setExpandedRowId(
                            state.expandedRowId === row.id ? null : row.id,
                          )
                        }
                        onSaveRow={state.handleUpdateRow}
                      />
                    ))
                  ) : (
                    <AppText
                      variant="caption"
                      color="textSecondary"
                      align="center"
                      style={{ paddingVertical: 16 }}
                    >
                      No rows match this filter.
                    </AppText>
                  )}
                </View>

                {!isAlreadyConfirmed ? (
                  <>
                    <ChipOptionGroup
                      label="Privacy Scope for Imported Rows"
                      options={IMPORT_SCOPE_OPTIONS}
                      selectedValue={state.defaultScope}
                      onSelect={state.setDefaultScope}
                    />

                    {state.detail.reconciliation.reviewRequiredCount > 0 ? (
                      <View
                        style={[
                          styles.switchRow,
                          {
                            borderColor: colors.border,
                            backgroundColor: colors.surfaceMuted,
                            borderRadius: radius.md,
                          },
                        ]}
                      >
                        <View style={{ flex: 1, marginRight: 10 }}>
                          <AppText variant="caption" weight="semibold">
                            Skip remaining review items
                          </AppText>
                          <AppText variant="label" color="textSecondary">
                            Commit ready rows now and leave unresolved items skipped.
                          </AppText>
                        </View>
                        <Switch
                          value={state.skipReviewRequired}
                          onValueChange={state.setSkipReviewRequired}
                          trackColor={{
                            false: colors.border,
                            true: colors.primary,
                          }}
                          thumbColor="#FFFFFF"
                        />
                      </View>
                    ) : null}

                    <View style={{ gap: spacing.sm }}>
                      <AppButton
                        title={`Confirm Import (${state.detail.reconciliation.readyCount} Ready)`}
                        onPress={state.handleConfirmImport}
                        isLoading={state.isConfirming}
                      />
                      <AppButton
                        title="Discard Draft"
                        onPress={() =>
                          state.handleDeleteImport(state.detail!.import.id, true)
                        }
                        variant="outline"
                        isLoading={state.isDeletingDraft}
                      />
                    </View>
                  </>
                ) : (
                  <AppButton
                    title="Already Confirmed — Close"
                    onPress={state.handleDone}
                  />
                )}
              </View>
            ) : state.step === "confirmed" && state.confirmResult ? (
              <View
                style={[
                  styles.receiptCard,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.success,
                    borderRadius: radius.lg,
                  },
                ]}
              >
                <CheckCircle2 size={36} color={colors.success} />
                <AppText
                  variant="sectionTitle"
                  weight="bold"
                  align="center"
                  style={{ marginTop: 8 }}
                >
                  {state.confirmResult.alreadyConfirmed
                    ? "Statement Already Imported"
                    : "Statement Imported Safely"}
                </AppText>
                <AppText
                  variant="caption"
                  color="textSecondary"
                  align="center"
                  style={{ marginTop: 4 }}
                >
                  {state.confirmResult.committedCount} transactions added ·{" "}
                  {state.confirmResult.duplicateCount} duplicates blocked ·{" "}
                  {state.confirmResult.skippedCount} skipped
                  {state.confirmResult.reconciledPlannedEventsCount > 0
                    ? ` · ${state.confirmResult.reconciledPlannedEventsCount} planned bills reconciled`
                    : ""}
                </AppText>
                <View style={{ width: "100%", marginTop: spacing.md }}>
                  <AppButton title="Done" onPress={state.handleDone} />
                </View>
              </View>
            ) : null}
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
  filterChips: {
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
    borderWidth: 1,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
  },
  receiptCard: {
    borderWidth: 1,
    padding: 20,
    alignItems: "center",
  },
});
