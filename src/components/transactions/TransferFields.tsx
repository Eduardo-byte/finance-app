import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { ArrowLeftRight, Users } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import { AccountRecord } from "../../services/accounts/accounts";
import { formatGbp } from "../../utils/formatters";

interface TransferFieldsProps {
  accounts: AccountRecord[];
  fromAccountId: string;
  toAccountId: string;
  onSelectFromAccount: (accountId: string) => void;
  onSelectToAccount: (accountId: string) => void;
}

export const TransferFields = ({
  accounts,
  fromAccountId,
  toAccountId,
  onSelectFromAccount,
  onSelectToAccount,
}: TransferFieldsProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const isSameAccount =
    fromAccountId.length > 0 &&
    toAccountId.length > 0 &&
    fromAccountId === toAccountId;

  const renderAccountOption = (
    account: AccountRecord,
    isSelected: boolean,
    isError: boolean,
    onPress: () => void,
  ) => (
    <TouchableOpacity
      key={account.id}
      style={[
        styles.accountRow,
        {
          borderRadius: radius.md,
          borderColor: isError
            ? colors.danger
            : isSelected
              ? colors.primary
              : colors.border,
          backgroundColor: isSelected ? colors.surfaceMuted : colors.surface,
        },
      ]}
      onPress={onPress}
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
              styles.jointBadge,
              { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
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

  return (
    <View style={{ marginTop: spacing.md }}>
      <View
        style={[
          styles.infoBanner,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor: colors.border,
            borderRadius: radius.md,
          },
        ]}
      >
        <ArrowLeftRight size={16} color={colors.primary} />
        <AppText variant="caption" color="textSecondary" style={styles.infoText}>
          Internal transfers move money between your accounts without inflating monthly
          income or spending.
        </AppText>
      </View>

      <AppText
        variant="label"
        weight="semibold"
        color="textSecondary"
        style={styles.sectionLabel}
      >
        From Account
      </AppText>
      {accounts.length > 0 ? (
        accounts.map((account) =>
          renderAccountOption(
            account,
            fromAccountId === account.id,
            false,
            () => onSelectFromAccount(account.id),
          ),
        )
      ) : (
        <AppText variant="caption" color="textSecondary">
          No accounts available yet. Add an account in Money Hub first.
        </AppText>
      )}

      <AppText
        variant="label"
        weight="semibold"
        color="textSecondary"
        style={styles.sectionLabel}
      >
        To Account
      </AppText>
      {accounts.length > 1 ? (
        accounts.map((account) =>
          renderAccountOption(
            account,
            toAccountId === account.id,
            isSameAccount && toAccountId === account.id,
            () => onSelectToAccount(account.id),
          ),
        )
      ) : (
        <AppText variant="caption" color="textSecondary">
          Add a second account in Money Hub to record internal transfers.
        </AppText>
      )}

      {isSameAccount ? (
        <AppText variant="caption" weight="semibold" color="danger" style={styles.errorHint}>
          Destination account must be different from the source account.
        </AppText>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  infoBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderWidth: 1,
  },
  infoText: {
    flex: 1,
    lineHeight: 17,
  },
  sectionLabel: {
    marginTop: 14,
    marginBottom: 8,
  },
  accountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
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
  jointBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    borderWidth: 1,
  },
  errorHint: {
    marginTop: 4,
  },
});
