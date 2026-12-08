import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { ChevronLeft, ChevronRight, Plus, Upload } from "lucide-react-native";
import { useRefreshOnAiMutation } from "../../hooks/useRefreshOnAiMutation";
import { useTransactionsLedger } from "../../hooks/useTransactionsLedger";
import { TransactionRecord } from "../../services/transactions/transactions";
import { TransactionForm } from "../../components/transactions/TransactionForm";
import { TransactionFilterBar } from "../../components/transactions/TransactionFilterBar";
import { TransactionRowItem } from "../../components/transactions/TransactionRowItem";
import { StatementImportModal } from "../../components/imports/StatementImportModal";
import { formatMonthHeading } from "../../utils/transactionFormatting";
import { formatGbp } from "../../utils/formatters";
import { useAppTheme } from "../../theme";
import { AppScreen } from "../../components/ui/AppScreen";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { AmountText } from "../../components/ui/AmountText";
import { AppButton } from "../../components/ui/AppButton";
import { EmptyState } from "../../components/ui/EmptyState";
import { PageAiInsight } from "../../ai/components/PageAiInsight";
import { AiHeaderButton } from "../../ai/components/AiHeaderButton";

export const TransactionsScreen = () => {
  const { colors, spacing } = useAppTheme();
  const {
    selectedDate,
    groupedTransactions,
    summary,
    searchQuery,
    activeFilter,
    isLoading,
    isRefreshing,
    loadError,
    setSearchQuery,
    setActiveFilter,
    handlePrevMonth,
    handleNextMonth,
    fetchTransactions,
    handleRefresh,
  } = useTransactionsLedger();

  const [isFormVisible, setIsFormVisible] = useState(false);
  const [isImportVisible, setIsImportVisible] = useState(false);
  const [editingTransaction, setEditingTransaction] =
    useState<TransactionRecord | null>(null);

  useFocusEffect(
    useCallback(() => {
      fetchTransactions();
    }, [fetchTransactions]),
  );

  useRefreshOnAiMutation(fetchTransactions);

  const handleOpenForm = (transaction?: TransactionRecord) => {
    setEditingTransaction(transaction || null);
    setIsFormVisible(true);
  };

  const handleCloseForm = () => {
    setIsFormVisible(false);
    setEditingTransaction(null);
  };

  return (
    <AppScreen
      withSafeArea={false}
      scrollable={false}
      containerStyle={{ paddingTop: 0 }}
    >
      <View
        style={[
          styles.monthSelector,
          {
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
          },
        ]}
      >
        <View style={styles.monthControls}>
          <TouchableOpacity
            onPress={handlePrevMonth}
            style={styles.chevron}
            accessibilityLabel="Previous month"
          >
            <ChevronLeft color={colors.textPrimary} size={22} />
          </TouchableOpacity>
          <AppText
            variant="cardTitle"
            weight="bold"
            style={{ marginHorizontal: spacing.md }}
          >
            {formatMonthHeading(selectedDate)}
          </AppText>
          <TouchableOpacity
            onPress={handleNextMonth}
            style={styles.chevron}
            accessibilityLabel="Next month"
          >
            <ChevronRight color={colors.textPrimary} size={22} />
          </TouchableOpacity>
        </View>
        <View style={styles.headerActions}>
          <TouchableOpacity
            onPress={() => setIsImportVisible(true)}
            style={[
              styles.importButton,
              {
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.border,
              },
            ]}
            accessibilityLabel="Import bank statement"
            activeOpacity={0.75}
          >
            <Upload size={16} color={colors.primary} />
            <AppText variant="label" weight="semibold" color="primary">
              Import
            </AppText>
          </TouchableOpacity>
          <AiHeaderButton />
        </View>
      </View>

      <View
        style={[
          styles.summaryCard,
          {
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm + 4,
          },
        ]}
      >
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <AppText
              variant="label"
              weight="bold"
              color="textSecondary"
              style={styles.upperLabel}
            >
              Income
            </AppText>
            <AmountText
              value={summary.income}
              type="income"
              variant="cardTitle"
              weight="bold"
            />
          </View>
          <View
            style={[styles.summaryDivider, { backgroundColor: colors.border }]}
          />
          <View style={styles.summaryItem}>
            <AppText
              variant="label"
              weight="bold"
              color="textSecondary"
              style={styles.upperLabel}
            >
              Expenses
            </AppText>
            <AmountText
              value={summary.expenses}
              type="expense"
              variant="cardTitle"
              weight="bold"
            />
          </View>
          <View
            style={[styles.summaryDivider, { backgroundColor: colors.border }]}
          />
          <View style={styles.summaryItem}>
            <AppText
              variant="label"
              weight="bold"
              color="textSecondary"
              style={styles.upperLabel}
            >
              Net Balance
            </AppText>
            <AmountText
              value={summary.netBalance}
              type={summary.netBalance >= 0 ? "positive" : "negative"}
              variant="cardTitle"
              weight="bold"
            />
          </View>
        </View>

        {summary.transferCount > 0 || summary.refundTotal > 0 ? (
          <AppText
            variant="label"
            color="textSecondary"
            align="center"
            style={styles.summaryFootnote}
          >
            {[
              summary.transferCount > 0
                ? `${summary.transferCount} internal ${summary.transferCount === 1 ? "transfer" : "transfers"} excluded`
                : null,
              summary.refundTotal > 0
                ? `${formatGbp(summary.refundTotal)} in refunds netted`
                : null,
            ]
              .filter(Boolean)
              .join(" · ")}
          </AppText>
        ) : null}
      </View>

      <TransactionFilterBar
        searchQuery={searchQuery}
        activeFilter={activeFilter}
        onChangeSearch={setSearchQuery}
        onSelectFilter={setActiveFilter}
      />

      <ScrollView
        style={styles.flex}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={colors.primary}
          />
        }
        contentContainerStyle={{
          paddingBottom: 100,
          paddingHorizontal: spacing.md,
        }}
      >
        <PageAiInsight type="transactions" />

        {loadError ? (
          <AppCard variant="default" style={{ marginTop: spacing.md }}>
            <AppText variant="body" weight="semibold" color="danger">
              Could not load your transactions
            </AppText>
            <AppText
              variant="caption"
              color="textSecondary"
              style={{ marginTop: 4, marginBottom: 12 }}
            >
              {loadError}
            </AppText>
            <AppButton title="Try Again" onPress={fetchTransactions} variant="outline" />
          </AppCard>
        ) : isLoading ? (
          <View style={styles.loadingState}>
            <ActivityIndicator size="small" color={colors.primary} />
            <AppText variant="caption" color="textSecondary">
              Loading your ledger...
            </AppText>
          </View>
        ) : groupedTransactions.length > 0 ? (
          groupedTransactions.map((group) => (
            <View key={group.dateKey} style={styles.groupContainer}>
              <AppText
                variant="label"
                weight="bold"
                color="textSecondary"
                style={[styles.upperLabel, styles.groupHeader]}
              >
                {group.label}
              </AppText>
              <AppCard variant="default" style={styles.groupCard}>
                {group.items.map((item, index) => (
                  <TransactionRowItem
                    key={item.id}
                    transaction={item}
                    isLastInGroup={index === group.items.length - 1}
                    onPress={handleOpenForm}
                  />
                ))}
              </AppCard>
            </View>
          ))
        ) : (
          <EmptyState
            title="No ledger items found"
            description="Adjust your search, switch months, or post a new transaction."
            buttonTitle="Post Transaction"
            onButtonPress={() => handleOpenForm()}
            style={{ marginTop: 32 }}
          />
        )}
      </ScrollView>

      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary }]}
        onPress={() => handleOpenForm()}
        accessibilityLabel="Add new transaction"
        activeOpacity={0.85}
      >
        <Plus color="#FFFFFF" size={24} />
      </TouchableOpacity>

      <TransactionForm
        isVisible={isFormVisible}
        onClose={handleCloseForm}
        onSuccess={fetchTransactions}
        initialData={editingTransaction}
      />

      <StatementImportModal
        visible={isImportVisible}
        onClose={() => setIsImportVisible(false)}
        onImported={fetchTransactions}
      />
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  monthSelector: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
  },
  monthControls: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  headerActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  importButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    minHeight: 38,
  },
  chevron: {
    padding: 8,
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  summaryCard: {
    borderBottomWidth: 1,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  summaryItem: {
    flex: 1,
    alignItems: "center",
  },
  summaryDivider: {
    width: 1,
    height: 24,
  },
  summaryFootnote: {
    marginTop: 6,
  },
  upperLabel: {
    textTransform: "uppercase",
  },
  loadingState: {
    marginTop: 36,
    alignItems: "center",
    gap: 8,
  },
  groupContainer: {
    marginTop: 14,
  },
  groupHeader: {
    marginBottom: 6,
    paddingHorizontal: 4,
  },
  groupCard: {
    paddingVertical: 0,
    paddingHorizontal: 16,
    marginVertical: 0,
  },
  fab: {
    position: "absolute",
    bottom: 24,
    right: 24,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 5,
  },
});
