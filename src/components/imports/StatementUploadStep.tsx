import React from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  TextInput,
} from "react-native";
import {
  FileText,
  ShieldCheck,
  Trash2,
  Upload,
  Users,
} from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { ChipOptionGroup } from "../ui/ChipOptionGroup";
import { AccountRecord } from "../../services/accounts/accounts";
import {
  StatementFileFormat,
  StatementImportRecord,
  StatementInstitution,
} from "../../services/imports/imports";
import {
  INSTITUTION_OPTIONS,
  formatInstitutionName,
} from "../../utils/statementImportFormatting";
import { formatGbp, formatShortDateUtc } from "../../utils/formatters";
import { ImportInputMode } from "../../hooks/useStatementImport";

interface StatementUploadStepProps {
  accounts: AccountRecord[];
  selectedAccountId: string;
  institution: StatementInstitution;
  uploadMode: ImportInputMode;
  pickedFileName: string | null;
  pickedFileSize: number | null;
  pickedFileFormat: StatementFileFormat;
  pastedCsvText: string;
  recentImports: StatementImportRecord[];
  isParsing: boolean;
  isDeletingDraft: boolean;
  onSelectAccount: (accountId: string) => void;
  onSelectInstitution: (institution: StatementInstitution) => void;
  onChangeUploadMode: (mode: ImportInputMode) => void;
  onPickDocument: () => void;
  onChangePastedCsv: (value: string) => void;
  onParseStatement: () => void;
  onOpenExistingImport: (importId: string) => void;
  onDeleteImport: (importId: string) => void;
}

export const StatementUploadStep = ({
  accounts,
  selectedAccountId,
  institution,
  uploadMode,
  pickedFileName,
  pickedFileSize,
  pickedFileFormat,
  pastedCsvText,
  recentImports,
  isParsing,
  isDeletingDraft,
  onSelectAccount,
  onSelectInstitution,
  onChangeUploadMode,
  onPickDocument,
  onChangePastedCsv,
  onParseStatement,
  onOpenExistingImport,
  onDeleteImport,
}: StatementUploadStepProps) => {
  const { colors, spacing, radius } = useAppTheme();

  return (
    <View>
      <View
        style={[
          styles.privacyBanner,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor: colors.border,
            borderRadius: radius.md,
          },
        ]}
      >
        <ShieldCheck size={16} color={colors.primary} />
        <AppText variant="caption" color="textSecondary" style={{ flex: 1 }}>
          Statements are parsed locally on your server with zero third-party AI
          uploads. Duplicate rows are automatically blocked.
        </AppText>
      </View>

      <AppText
        variant="label"
        weight="semibold"
        color="textSecondary"
        style={{ marginTop: spacing.md, marginBottom: 8 }}
      >
        Target Account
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
                      styles.jointTag,
                      {
                        borderColor: colors.border,
                        backgroundColor: colors.surface,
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
          Add an account in Money Hub before importing a statement.
        </AppText>
      )}

      <ChipOptionGroup
        label="UK Bank Format"
        options={INSTITUTION_OPTIONS}
        selectedValue={institution}
        onSelect={onSelectInstitution}
      />

      <View
        style={[
          styles.modeBar,
          {
            backgroundColor: colors.surfaceMuted,
            borderRadius: radius.md,
            marginTop: spacing.md,
          },
        ]}
      >
        <TouchableOpacity
          style={[
            styles.modeButton,
            {
              borderRadius: radius.sm,
              backgroundColor:
                uploadMode === "file" ? colors.primary : "transparent",
            },
          ]}
          onPress={() => onChangeUploadMode("file")}
          activeOpacity={0.75}
        >
          <AppText
            variant="caption"
            weight="semibold"
            color={uploadMode === "file" ? "white" : "textSecondary"}
          >
            Upload CSV / PDF
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.modeButton,
            {
              borderRadius: radius.sm,
              backgroundColor:
                uploadMode === "paste" ? colors.primary : "transparent",
            },
          ]}
          onPress={() => onChangeUploadMode("paste")}
          activeOpacity={0.75}
        >
          <AppText
            variant="caption"
            weight="semibold"
            color={uploadMode === "paste" ? "white" : "textSecondary"}
          >
            Paste CSV Text
          </AppText>
        </TouchableOpacity>
      </View>

      {uploadMode === "file" ? (
        <TouchableOpacity
          style={[
            styles.dropzone,
            {
              borderColor: pickedFileName ? colors.primary : colors.border,
              backgroundColor: colors.surfaceMuted,
              borderRadius: radius.lg,
              marginTop: spacing.sm + 4,
            },
          ]}
          onPress={onPickDocument}
          activeOpacity={0.75}
        >
          {pickedFileName ? (
            <FileText size={26} color={colors.primary} />
          ) : (
            <Upload size={26} color={colors.primary} />
          )}
          <AppText
            variant="body"
            weight="semibold"
            color="textPrimary"
            align="center"
            style={{ marginTop: 8 }}
          >
            {pickedFileName || "Choose CSV or PDF Statement"}
          </AppText>
          <AppText
            variant="caption"
            color="textSecondary"
            align="center"
            style={{ marginTop: 4 }}
          >
            {pickedFileName
              ? `${pickedFileFormat.toUpperCase()}${pickedFileSize ? ` · ${Math.max(1, Math.round(pickedFileSize / 1024))} KB` : ""} · Tap to replace`
              : "Supports HSBC, Chase, Revolut & any UK bank CSV or PDF up to 10 MB"}
          </AppText>
        </TouchableOpacity>
      ) : (
        <View style={{ marginTop: spacing.sm + 4 }}>
          <AppText
            variant="label"
            weight="semibold"
            color="textSecondary"
            style={{ marginBottom: 6 }}
          >
            Statement CSV Rows
          </AppText>
          <TextInput
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            placeholder="Paste HSBC, Chase, or Revolut CSV rows here..."
            placeholderTextColor={colors.textSecondary}
            value={pastedCsvText}
            onChangeText={onChangePastedCsv}
            style={[
              styles.csvInput,
              {
                borderColor: colors.border,
                backgroundColor: colors.surface,
                color: colors.textPrimary,
                borderRadius: radius.md,
              },
            ]}
          />
        </View>
      )}

      <View style={{ marginTop: spacing.md }}>
        <AppButton
          title="Parse Statement"
          onPress={onParseStatement}
          isLoading={isParsing}
        />
      </View>

      {recentImports.length > 0 ? (
        <View style={{ marginTop: spacing.lg }}>
          <AppText
            variant="label"
            weight="semibold"
            color="textSecondary"
            style={{ marginBottom: 8 }}
          >
            Recent Statement Imports
          </AppText>
          {recentImports.map((item) => (
            <View
              key={item.id}
              style={[
                styles.recentRow,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surfaceMuted,
                  borderRadius: radius.md,
                },
              ]}
            >
              <TouchableOpacity
                style={styles.recentMain}
                onPress={() => onOpenExistingImport(item.id)}
                activeOpacity={0.75}
              >
                <AppText variant="caption" weight="bold" numberOfLines={1}>
                  {item.file_name || formatInstitutionName(item.institution)}
                </AppText>
                <AppText variant="label" color="textSecondary">
                  {formatInstitutionName(item.institution)} ·{" "}
                  {item.status === "confirmed" ? "Confirmed" : "In Review"}
                  {item.created_at
                    ? ` · ${formatShortDateUtc(item.created_at)}`
                    : ""}
                </AppText>
              </TouchableOpacity>
              {item.status !== "confirmed" ? (
                <TouchableOpacity
                  onPress={() => onDeleteImport(item.id)}
                  disabled={isDeletingDraft}
                  style={styles.deleteIcon}
                  accessibilityLabel={`Delete draft ${item.file_name || "import"}`}
                >
                  <Trash2 size={16} color={colors.danger} />
                </TouchableOpacity>
              ) : null}
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  privacyBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderWidth: 1,
  },
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 11,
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
  jointTag: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  modeBar: {
    flexDirection: "row",
    padding: 4,
  },
  modeButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 40,
  },
  dropzone: {
    borderWidth: 1.5,
    borderStyle: "dashed",
    paddingVertical: 22,
    paddingHorizontal: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  csvInput: {
    borderWidth: 1,
    padding: 12,
    minHeight: 128,
    fontSize: 13,
  },
  recentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 10,
    borderWidth: 1,
    marginBottom: 8,
  },
  recentMain: {
    flex: 1,
    marginRight: 8,
    gap: 2,
  },
  deleteIcon: {
    padding: 8,
    minWidth: 36,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});
