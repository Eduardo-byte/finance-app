import React from "react";
import { View, StyleSheet } from "react-native";
import {
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  Clock,
  EyeOff,
  Home,
  RotateCcw,
  Users,
} from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import { AmountText } from "../ui/AmountText";
import { ListRow } from "../ui/ListRow";
import { TransactionRecord } from "../../services/transactions/transactions";
import {
  getResponsibilityBadgeLabel,
  resolveTransactionScope,
  resolveTransactionStatus,
} from "../../utils/transactionFormatting";

interface TransactionRowItemProps {
  transaction: TransactionRecord;
  isLastInGroup: boolean;
  onPress: (transaction: TransactionRecord) => void;
}

export const TransactionRowItem = ({
  transaction,
  isLastInGroup,
  onPress,
}: TransactionRowItemProps) => {
  const { colors, isDarkMode } = useAppTheme();
  const scope = resolveTransactionScope(transaction);
  const status = resolveTransactionStatus(transaction);
  const responsibilityBadge = getResponsibilityBadgeLabel(
    transaction.responsibility_type,
  );

  const isTransfer = transaction.type === "transfer";
  const isRefund = transaction.type === "refund";
  const isIncome = transaction.type === "income";

  const sourceName = transaction.accounts?.name || "Account";
  const destinationName = transaction.transfer_to_account?.name || null;

  const title = isTransfer
    ? transaction.note ||
      (destinationName ? `${sourceName} to ${destinationName}` : "Internal Transfer")
    : transaction.note ||
      transaction.categories?.name ||
      (isRefund ? "Refund" : "Transaction");

  const accountSummary = isTransfer
    ? destinationName
      ? `${sourceName} → ${destinationName}`
      : `${sourceName} transfer`
    : transaction.categories?.name && transaction.note
      ? `${sourceName} · ${transaction.categories.name}`
      : transaction.expense_nature && transaction.type === "expense"
        ? `${sourceName} · ${transaction.expense_nature}`
        : sourceName;

  const iconBackground = isIncome
    ? isDarkMode
      ? "rgba(16, 185, 129, 0.2)"
      : "#E6FBF4"
    : isTransfer
      ? isDarkMode
        ? "rgba(13, 148, 136, 0.2)"
        : "#E6F7F5"
      : isRefund
        ? isDarkMode
          ? "rgba(20, 184, 166, 0.2)"
          : "#CCFBF1"
        : isDarkMode
          ? "rgba(239, 68, 68, 0.2)"
          : "#FEE2E2";

  const renderLeftIcon = () => {
    if (isIncome) {
      return <ArrowDownLeft size={16} color={colors.success} />;
    }
    if (isTransfer) {
      return <ArrowLeftRight size={16} color={colors.primary} />;
    }
    if (isRefund) {
      return <RotateCcw size={16} color={colors.accent} />;
    }
    return <ArrowUpRight size={16} color={colors.danger} />;
  };

  const renderScopeBadge = () => {
    if (scope === "private") {
      return (
        <View style={styles.badge}>
          <EyeOff size={11} color={colors.textSecondary} />
          <AppText variant="label" color="textSecondary">
            Private
          </AppText>
        </View>
      );
    }
    if (scope === "household") {
      return (
        <View style={styles.badge}>
          <Home size={11} color={colors.primary} />
          <AppText variant="label" color="primary">
            Household
          </AppText>
        </View>
      );
    }
    return (
      <View style={styles.badge}>
        <Users size={11} color={colors.primary} />
        <AppText variant="label" color="primary">
          Shared
        </AppText>
      </View>
    );
  };

  const amountType = isIncome
    ? "income"
    : isRefund
      ? "positive"
      : isTransfer
        ? "neutral"
        : "expense";

  return (
    <ListRow
      title={title}
      subtitle={
        <View style={styles.subtitleWrap}>
          <AppText variant="caption" color="textSecondary" numberOfLines={1}>
            {accountSummary}
          </AppText>
          <View style={styles.badgesRow}>
            {renderScopeBadge()}
            {status === "pending" ? (
              <View
                style={[
                  styles.pill,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.warning,
                  },
                ]}
              >
                <Clock size={10} color={colors.warning} />
                <AppText variant="label" weight="semibold" color="warning">
                  Pending
                </AppText>
              </View>
            ) : null}
            {responsibilityBadge ? (
              <View
                style={[
                  styles.pill,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.border,
                  },
                ]}
              >
                <AppText variant="label" weight="semibold" color="textSecondary">
                  {responsibilityBadge}
                </AppText>
              </View>
            ) : null}
          </View>
        </View>
      }
      leftIcon={
        <View style={[styles.iconDot, { backgroundColor: iconBackground }]}>
          {renderLeftIcon()}
        </View>
      }
      rightElement={
        <View style={styles.amountCol}>
          <AmountText
            value={Math.abs(Number(transaction.amount) || 0)}
            type={amountType}
            showSign={!isTransfer}
            weight="bold"
          />
          {isTransfer ? (
            <AppText variant="label" color="textSecondary">
              Transfer
            </AppText>
          ) : isRefund ? (
            <AppText variant="label" color="accent">
              Refund
            </AppText>
          ) : null}
        </View>
      }
      onPress={() => onPress(transaction)}
      style={isLastInGroup ? { borderBottomWidth: 0 } : undefined}
    />
  );
};

const styles = StyleSheet.create({
  subtitleWrap: {
    gap: 4,
    marginTop: 2,
  },
  badgesRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 6,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  pill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
    borderWidth: 1,
  },
  iconDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  amountCol: {
    alignItems: "flex-end",
    gap: 2,
  },
});
