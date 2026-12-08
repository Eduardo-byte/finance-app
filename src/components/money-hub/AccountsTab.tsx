import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  Wallet,
  CreditCard,
  PiggyBank,
  Shield,
  TrendingUp,
  RefreshCw,
  Upload,
} from "lucide-react-native";
import { useRefreshOnAiMutation } from "../../hooks/useRefreshOnAiMutation";
import {
  AccountRecord,
  AccountsService,
} from "../../services/accounts/accounts";
import { AccountTypesService } from "../../services/accounts/accountTypes";
import {
  formatAccountPurposeLabel,
  formatInstitutionLabel,
  inferAccountPurpose,
  isAccountSpendable,
  summarizeAccountsPortfolio,
} from "../../utils/accountMetrics";
import { formatGbp } from "../../utils/formatters";
import { useAppTheme } from "../../theme";

import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppBadge } from "../ui/AppBadge";
import { AppSectionHeader } from "../ui/AppSectionHeader";
import { EmptyState } from "../ui/EmptyState";
import { AccountFormModal } from "./AccountFormModal";
import { StatementImportModal } from "../imports/StatementImportModal";

export const AccountsTab = () => {
  const { colors, spacing, radius, isDarkMode } = useAppTheme();
  const [accounts, setAccounts] = useState<AccountRecord[]>([]);
  const [accountTypes, setAccountTypes] = useState<{ name: string }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isImportVisible, setIsImportVisible] = useState(false);
  const [importAccountId, setImportAccountId] = useState<string | null>(null);
  const [editingAccount, setEditingAccount] = useState<AccountRecord | null>(
    null,
  );
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchAccounts = useCallback(async () => {
    try {
      const [accountsRes, typesRes] = await Promise.all([
        AccountsService.getAll(),
        AccountTypesService.getAll().catch(() => []),
      ]);
      if (!mountedRef.current) return;
      setAccounts(Array.isArray(accountsRes) ? accountsRes : []);
      setAccountTypes(Array.isArray(typesRes) ? typesRes : []);
      setLoadError(null);
    } catch (error) {
      if (!mountedRef.current) return;
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't load your accounts right now.";
      setLoadError(message);
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchAccounts();
    }, [fetchAccounts]),
  );

  useRefreshOnAiMutation(fetchAccounts);

  const handleOpenModal = (account: AccountRecord | null = null) => {
    setEditingAccount(account);
    setIsModalVisible(true);
  };

  const handleOpenImport = (accountId: string | null = null) => {
    setImportAccountId(accountId);
    setIsImportVisible(true);
  };

  const renderPurposeIcon = (account: AccountRecord) => {
    const purpose = inferAccountPurpose(account);
    if (purpose === "credit_card") {
      return <CreditCard size={18} color={colors.warning} />;
    }
    if (purpose === "emergency_fund") {
      return <Shield size={18} color={colors.primary} />;
    }
    if (purpose === "savings") {
      return <PiggyBank size={18} color={colors.primary} />;
    }
    if (purpose === "investment") {
      return <TrendingUp size={18} color={colors.accent} />;
    }
    return <Wallet size={18} color={colors.primary} />;
  };

  if (isLoading && accounts.length === 0) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  }

  const portfolio = summarizeAccountsPortfolio(accounts);

  return (
    <View style={styles.container}>
      {/* Liquid Spendable vs Total Net Worth Header */}
      <View style={[styles.summaryRow, { marginBottom: spacing.md }]}>
        <AppCard variant="elevated" accentBorder="primary" style={styles.summaryCard}>
          <AppText
            variant="label"
            weight="bold"
            color="textSecondary"
            style={styles.summaryLabel}
          >
            Liquid Spendable
          </AppText>
          <AppText
            variant="sectionTitle"
            weight="bold"
            color={portfolio.liquidSpendable < 0 ? "danger" : "primary"}
            style={{ marginTop: 4 }}
            numberOfLines={1}
          >
            {formatGbp(portfolio.liquidSpendable)}
          </AppText>
          <AppText
            variant="label"
            color="textSecondary"
            style={{ marginTop: 4 }}
          >
            {portfolio.spendableCount}{" "}
            {portfolio.spendableCount === 1 ? "account" : "accounts"} in Safe to
            Spend
          </AppText>
        </AppCard>

        <AppCard variant="elevated" style={styles.summaryCard}>
          <AppText
            variant="label"
            weight="bold"
            color="textSecondary"
            style={styles.summaryLabel}
          >
            Total Net Worth
          </AppText>
          <AppText
            variant="sectionTitle"
            weight="bold"
            color={portfolio.totalNetWorth < 0 ? "danger" : "textPrimary"}
            style={{ marginTop: 4 }}
            numberOfLines={1}
          >
            {formatGbp(portfolio.totalNetWorth)}
          </AppText>
          <AppText
            variant="label"
            color="textSecondary"
            style={{ marginTop: 4 }}
          >
            {formatGbp(portfolio.protectedBalance)} ring-fenced
          </AppText>
        </AppCard>
      </View>

      {loadError ? (
        <TouchableOpacity activeOpacity={0.8} onPress={fetchAccounts}>
          <AppCard
            variant="muted"
            accentBorder="warning"
            style={{ marginBottom: spacing.sm }}
          >
            <View style={styles.errorRow}>
              <RefreshCw size={15} color={colors.warning} />
              <AppText
                variant="caption"
                color="textSecondary"
                style={{ flex: 1, marginLeft: 8 }}
              >
                {loadError} Tap to retry.
              </AppText>
            </View>
          </AppCard>
        </TouchableOpacity>
      ) : null}

      <AppSectionHeader
        title="Bank & Savings Accounts"
        actionTitle="+ Account"
        onActionPress={() => handleOpenModal(null)}
      />

      {accounts.length > 0 ? (
        <TouchableOpacity
          style={[
            styles.importStrip,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.md,
            },
          ]}
          onPress={() => handleOpenImport(accounts[0]?.id ?? null)}
          activeOpacity={0.75}
          accessibilityLabel="Import bank statement CSV or PDF"
        >
          <Upload size={16} color={colors.primary} />
          <AppText
            variant="caption"
            weight="semibold"
            color="primary"
            style={{ flex: 1 }}
          >
            Import Bank Statement (HSBC, Chase, Revolut CSV / PDF)
          </AppText>
        </TouchableOpacity>
      ) : null}

      {accounts.length > 0 ? (
        <View style={styles.listStack}>
          {accounts.map((account) => {
            const spendable = isAccountSpendable(account);
            const purposeLabel = formatAccountPurposeLabel(
              account.account_purpose,
              account.type,
            );
            const institutionLabel = formatInstitutionLabel(
              account.institution,
            );
            const limitText =
              account.credit_limit_minor && account.credit_limit_minor > 0
                ? `Credit limit ${formatGbp(account.credit_limit_minor / 100, { decimals: 0 })}`
                : account.overdraft_limit_minor &&
                    account.overdraft_limit_minor > 0
                  ? `Overdraft ${formatGbp(account.overdraft_limit_minor / 100, { decimals: 0 })}`
                  : null;

            return (
              <TouchableOpacity
                key={account.id}
                style={[
                  styles.accountCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    borderRadius: radius.lg,
                    padding: spacing.md,
                  },
                ]}
                onPress={() => handleOpenModal(account)}
                activeOpacity={0.75}
              >
                <View style={styles.accountMainRow}>
                  <View
                    style={[
                      styles.iconTile,
                      {
                        backgroundColor: isDarkMode ? "#1E293B" : "#F1F5F9",
                        borderRadius: radius.md,
                      },
                    ]}
                  >
                    {renderPurposeIcon(account)}
                  </View>

                  <View style={styles.accountInfoCol}>
                    <AppText variant="cardTitle" weight="bold" numberOfLines={1}>
                      {account.name}
                    </AppText>
                    <AppText
                      variant="caption"
                      color="textSecondary"
                      style={{ marginTop: 2 }}
                    >
                      {institutionLabel
                        ? `${institutionLabel} • ${purposeLabel}`
                        : purposeLabel}
                    </AppText>
                  </View>

                  <View style={styles.balanceCol}>
                    <AppText
                      variant="cardTitle"
                      weight="bold"
                      color={account.balance < 0 ? "danger" : "textPrimary"}
                    >
                      {formatGbp(account.balance)}
                    </AppText>
                    {limitText ? (
                      <AppText
                        variant="label"
                        color="textSecondary"
                        style={{ marginTop: 2 }}
                      >
                        {limitText}
                      </AppText>
                    ) : null}
                  </View>
                </View>

                <View style={[styles.badgeRow, { marginTop: spacing.sm }]}>
                  <View style={styles.badgeLeft}>
                    <AppBadge
                      label={spendable ? "Safe to Spend" : "Protected"}
                      variant={spendable ? "primary" : "neutral"}
                    />
                    {account.is_joint ? (
                      <AppBadge label="Joint 50/50" variant="success" />
                    ) : null}
                    {institutionLabel ? (
                      <AppBadge label={institutionLabel} variant="neutral" />
                    ) : null}
                  </View>
                  <TouchableOpacity
                    onPress={() => handleOpenImport(account.id)}
                    style={[
                      styles.cardImportPill,
                      {
                        borderColor: colors.border,
                        backgroundColor: colors.surfaceMuted,
                      },
                    ]}
                    accessibilityLabel={`Import statement for ${account.name}`}
                    activeOpacity={0.75}
                  >
                    <Upload size={12} color={colors.primary} />
                    <AppText variant="label" weight="semibold" color="primary">
                      Import
                    </AppText>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      ) : (
        <EmptyState
          title="No accounts yet"
          description="Add your bank accounts, savings pots, or cards to track liquid cash and net worth."
          buttonTitle="Add Account"
          onButtonPress={() => handleOpenModal(null)}
        />
      )}

      <AccountFormModal
        visible={isModalVisible}
        editingAccount={editingAccount}
        accountTypes={accountTypes}
        onClose={() => setIsModalVisible(false)}
        onSaved={fetchAccounts}
      />

      <StatementImportModal
        visible={isImportVisible}
        initialAccountId={importAccountId}
        onClose={() => setIsImportVisible(false)}
        onImported={fetchAccounts}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  loading: {
    paddingVertical: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  summaryRow: {
    flexDirection: "row",
    gap: 10,
  },
  summaryCard: {
    flex: 1,
    marginVertical: 0,
  },
  summaryLabel: {
    textTransform: "uppercase",
    letterSpacing: 0.4,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  listStack: {
    gap: 10,
    marginTop: 8,
  },
  accountCard: {
    borderWidth: 1,
  },
  accountMainRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconTile: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  accountInfoCol: {
    flex: 1,
  },
  balanceCol: {
    alignItems: "flex-end",
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  badgeLeft: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    flex: 1,
  },
  importStrip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderWidth: 1,
    marginTop: 6,
    marginBottom: 4,
    minHeight: 44,
  },
  cardImportPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
});
