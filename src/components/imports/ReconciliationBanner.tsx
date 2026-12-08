import React from "react";
import { View, StyleSheet } from "react-native";
import { AlertTriangle, CheckCircle2, Info } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import {
  StatementImportRecord,
  StatementReconciliationSummary,
} from "../../services/imports/imports";
import { formatInstitutionName } from "../../utils/statementImportFormatting";
import { formatGbp } from "../../utils/formatters";

interface ReconciliationBannerProps {
  importRecord: StatementImportRecord;
  reconciliation: StatementReconciliationSummary;
  warnings: string[];
  alreadyImported?: boolean;
}

export const ReconciliationBanner = ({
  importRecord,
  reconciliation,
  warnings,
  alreadyImported,
}: ReconciliationBannerProps) => {
  const { colors, radius } = useAppTheme();

  const isReconciled = reconciliation.status === "reconciled";
  const isMismatch = reconciliation.status === "mismatch";

  const accentColor = isReconciled
    ? colors.success
    : isMismatch
      ? colors.warning
      : colors.primary;

  const heading = isReconciled
    ? "Opening & closing balances match to the penny"
    : isMismatch
      ? `Balance discrepancy of ${formatGbp(Math.abs(reconciliation.reconciledBalanceDiff ?? 0))}`
      : "Running balances not included in this file";

  const subtext = isReconciled
    ? `${formatInstitutionName(importRecord.institution)} · ${reconciliation.totalRows} parsed rows verified cleanly.`
    : isMismatch
      ? "Review missing or extra lines before confirming your import."
      : `${formatInstitutionName(importRecord.institution)} · ${reconciliation.totalRows} rows extracted and checked for duplicates.`;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surfaceMuted,
          borderColor: accentColor,
          borderRadius: radius.lg,
        },
      ]}
    >
      <View style={styles.headerRow}>
        {isReconciled ? (
          <CheckCircle2 size={18} color={colors.success} />
        ) : isMismatch ? (
          <AlertTriangle size={18} color={colors.warning} />
        ) : (
          <Info size={18} color={colors.primary} />
        )}
        <View style={{ flex: 1 }}>
          <AppText variant="body" weight="bold" color="textPrimary">
            {heading}
          </AppText>
          <AppText variant="caption" color="textSecondary" style={{ marginTop: 2 }}>
            {subtext}
          </AppText>
        </View>
      </View>

      {reconciliation.openingBalance !== null &&
      reconciliation.closingBalance !== null ? (
        <View style={[styles.balanceStrip, { borderTopColor: colors.border }]}>
          <View style={styles.balanceCell}>
            <AppText variant="label" color="textSecondary">
              Opening
            </AppText>
            <AppText variant="caption" weight="bold">
              {formatGbp(reconciliation.openingBalance)}
            </AppText>
          </View>
          <View style={styles.balanceCell}>
            <AppText variant="label" color="textSecondary">
              Net Rows
            </AppText>
            <AppText
              variant="caption"
              weight="bold"
              color={reconciliation.netRowsSum >= 0 ? "success" : "danger"}
            >
              {formatGbp(reconciliation.netRowsSum, { showSign: true })}
            </AppText>
          </View>
          <View style={styles.balanceCell}>
            <AppText variant="label" color="textSecondary">
              Closing
            </AppText>
            <AppText variant="caption" weight="bold">
              {formatGbp(reconciliation.closingBalance)}
            </AppText>
          </View>
        </View>
      ) : null}

      <View style={styles.statsWrap}>
        <View
          style={[
            styles.statPill,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <AppText variant="label" weight="semibold" color="success">
            {reconciliation.readyCount} Ready
          </AppText>
        </View>
        {reconciliation.reviewRequiredCount > 0 ? (
          <View
            style={[
              styles.statPill,
              { backgroundColor: colors.surface, borderColor: colors.warning },
            ]}
          >
            <AppText variant="label" weight="semibold" color="warning">
              {reconciliation.reviewRequiredCount} Needs Review
            </AppText>
          </View>
        ) : null}
        {reconciliation.duplicateCount > 0 ? (
          <View
            style={[
              styles.statPill,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <AppText variant="label" weight="semibold" color="textSecondary">
              {reconciliation.duplicateCount}{" "}
              {reconciliation.duplicateCount === 1 ? "Duplicate" : "Duplicates"}
            </AppText>
          </View>
        ) : null}
        {reconciliation.transferCount > 0 ? (
          <View
            style={[
              styles.statPill,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <AppText variant="label" weight="semibold" color="primary">
              {reconciliation.transferCount}{" "}
              {reconciliation.transferCount === 1 ? "Transfer" : "Transfers"}
            </AppText>
          </View>
        ) : null}
        {reconciliation.debtPaymentCount > 0 ? (
          <View
            style={[
              styles.statPill,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <AppText variant="label" weight="semibold" color="accent">
              {reconciliation.debtPaymentCount}{" "}
              {reconciliation.debtPaymentCount === 1
                ? "Debt Payment"
                : "Debt Payments"}
            </AppText>
          </View>
        ) : null}
      </View>

      {alreadyImported || warnings.length > 0 ? (
        <View style={[styles.warningsBox, { borderTopColor: colors.border }]}>
          {warnings.map((warning, idx) => (
            <AppText
              key={`${idx}-${warning.slice(0, 18)}`}
              variant="label"
              color="warning"
              style={{ lineHeight: 16 }}
            >
              {warning}
            </AppText>
          ))}
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 12,
    gap: 10,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  balanceStrip: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  balanceCell: {
    flex: 1,
    alignItems: "center",
    gap: 2,
  },
  statsWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  statPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  warningsBox: {
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: 4,
  },
});
