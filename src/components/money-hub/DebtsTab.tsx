import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import {
  ArrowLeftRight,
  CreditCard,
  Plus,
  RefreshCw,
  User,
  Users,
} from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { useDebtsHub } from "../../hooks/useDebtsHub";
import {
  DebtRecord,
  DebtStatusFilter,
  DebtsService,
} from "../../services/debts/debts";
import { groupDebtsByStructure } from "../../utils/debtFormatting";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppSectionHeader } from "../ui/AppSectionHeader";
import { EmptyState } from "../ui/EmptyState";
import { DebtPortfolioSummaryCard } from "./DebtPortfolioSummaryCard";
import { DebtCardItem } from "./DebtCardItem";
import { DebtFormModal } from "./DebtFormModal";
import { DebtPaymentModal, DebtPaymentModalMode } from "./DebtPaymentModal";
import { BalanceTransferModal } from "./BalanceTransferModal";

const STATUS_FILTERS: { id: DebtStatusFilter; label: string }[] = [
  { id: "active", label: "Active" },
  { id: "paid_off", label: "Paid Off" },
  { id: "all", label: "All" },
];

export const DebtsTab = () => {
  const { colors, spacing, radius } = useAppTheme();
  const {
    viewMode,
    statusFilter,
    summary,
    debts,
    accounts,
    isLoading,
    loadError,
    reloadCurrentView,
    handleSwitchView,
    handleSwitchStatus,
  } = useDebtsHub();

  const [isFormVisible, setIsFormVisible] = useState(false);
  const [editingDebt, setEditingDebt] = useState<DebtRecord | null>(null);

  const [isPaymentVisible, setIsPaymentVisible] = useState(false);
  const [paymentMode, setPaymentMode] =
    useState<DebtPaymentModalMode>("payment");
  const [paymentDebt, setPaymentDebt] = useState<DebtRecord | null>(null);

  const [isSimulatorVisible, setIsSimulatorVisible] = useState(false);
  const [simulatorDebt, setSimulatorDebt] = useState<DebtRecord | null>(null);

  const handleOpenAddDebt = () => {
    setEditingDebt(null);
    setIsFormVisible(true);
  };

  const handleOpenEditDebt = (debt: DebtRecord) => {
    setEditingDebt(debt);
    setIsFormVisible(true);
  };

  const handleOpenPayment = (debt: DebtRecord, mode: DebtPaymentModalMode) => {
    setPaymentDebt(debt);
    setPaymentMode(mode);
    setIsPaymentVisible(true);
  };

  const handleOpenSimulator = (debt: DebtRecord | null = null) => {
    setSimulatorDebt(debt);
    setIsSimulatorVisible(true);
  };

  const handleDeleteDebt = (debt: DebtRecord) => {
    Alert.alert(
      "Delete debt record",
      `Remove "${debt.creditor}" from your tracked debts? This cannot be undone.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await DebtsService.delete(debt.id);
              useFinanceRefreshStore.getState().triggerRefresh("debts");
              await reloadCurrentView();
            } catch (error) {
              const message =
                error instanceof Error && error.message
                  ? error.message
                  : "We couldn't delete this debt right now.";
              Alert.alert("Could not delete debt", message);
            }
          },
        },
      ],
    );
  };

  if (isLoading && debts.length === 0 && !summary) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  }

  const { revolving, fixedTerm } = groupDebtsByStructure(debts);
  const activeDebts = (summary?.debts ?? debts).filter(
    (item) => item.status === "active",
  );

  return (
    <View style={styles.container}>
      {/* Personal / Household View Switcher */}
      <View
        style={[
          styles.viewBar,
          {
            backgroundColor: colors.surfaceMuted,
            borderRadius: radius.md,
            marginBottom: spacing.sm,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => handleSwitchView("personal")}
          style={[
            styles.viewTab,
            { borderRadius: radius.sm },
            viewMode === "personal" && { backgroundColor: colors.surface },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Personal debts view"
        >
          <User
            size={14}
            color={
              viewMode === "personal" ? colors.primary : colors.textSecondary
            }
          />
          <AppText
            variant="caption"
            weight="bold"
            color={viewMode === "personal" ? "textPrimary" : "textSecondary"}
            style={{ marginLeft: 6 }}
          >
            Personal
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => handleSwitchView("household")}
          style={[
            styles.viewTab,
            { borderRadius: radius.sm },
            viewMode === "household" && { backgroundColor: colors.surface },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Household debts view"
        >
          <Users
            size={14}
            color={
              viewMode === "household" ? colors.primary : colors.textSecondary
            }
          />
          <AppText
            variant="caption"
            weight="bold"
            color={viewMode === "household" ? "textPrimary" : "textSecondary"}
            style={{ marginLeft: 6 }}
          >
            Household
          </AppText>
        </TouchableOpacity>
      </View>

      {/* Primary Action Strip: Add Debt + 0% Balance Transfer Simulator */}
      <View style={[styles.topActionRow, { marginBottom: spacing.md }]}>
        <TouchableOpacity
          onPress={handleOpenAddDebt}
          style={[
            styles.primaryActionBtn,
            { backgroundColor: colors.primary, borderRadius: radius.md },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Add debt"
        >
          <Plus size={15} color="#ffffff" />
          <AppText
            variant="caption"
            weight="bold"
            color="white"
            style={{ marginLeft: 6 }}
          >
            Add Debt
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleOpenSimulator(activeDebts[0] ?? null)}
          style={[
            styles.secondaryActionBtn,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.md,
            },
          ]}
          accessibilityRole="button"
          accessibilityLabel="Open 0% balance transfer simulator"
        >
          <ArrowLeftRight size={15} color={colors.primary} />
          <AppText
            variant="caption"
            weight="bold"
            color="primary"
            style={{ marginLeft: 6 }}
          >
            0% Transfer Simulator
          </AppText>
        </TouchableOpacity>
      </View>

      {loadError && (
        <AppCard
          style={{
            padding: spacing.md,
            marginBottom: spacing.md,
            borderColor: colors.danger,
            borderWidth: 1,
          }}
        >
          <AppText variant="body" weight="semibold" color="danger">
            Could not load debts
          </AppText>
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: 4 }}
          >
            {loadError}
          </AppText>
          <TouchableOpacity
            onPress={() => void reloadCurrentView()}
            style={[
              styles.retryBtn,
              { backgroundColor: colors.surfaceMuted, borderRadius: radius.md },
            ]}
          >
            <RefreshCw size={14} color={colors.primary} />
            <AppText
              variant="caption"
              weight="bold"
              color="primary"
              style={{ marginLeft: 6 }}
            >
              Try Again
            </AppText>
          </TouchableOpacity>
        </AppCard>
      )}

      <DebtPortfolioSummaryCard summary={summary} />

      {/* Status Filter Pills */}
      <View style={[styles.filterRow, { marginBottom: spacing.md }]}>
        {STATUS_FILTERS.map((filter) => {
          const active = statusFilter === filter.id;
          return (
            <TouchableOpacity
              key={filter.id}
              onPress={() => handleSwitchStatus(filter.id)}
              style={[
                styles.filterPill,
                {
                  borderRadius: radius.full,
                  borderColor: active ? colors.primary : colors.border,
                  backgroundColor: active ? colors.primary : colors.surface,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Filter debts: ${filter.label}`}
            >
              <AppText
                variant="caption"
                weight="semibold"
                color={active ? "white" : "textSecondary"}
              >
                {filter.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {debts.length === 0 ? (
        <EmptyState
          icon={<CreditCard size={34} color={colors.textSecondary} />}
          title="No debts in this view"
          description="Add a credit card, loan, or 0% instalment plan to track payoff dates and promo deadlines."
          buttonTitle="Add Debt"
          onButtonPress={handleOpenAddDebt}
        />
      ) : (
        <View>
          {revolving.length > 0 && (
            <View style={{ marginBottom: spacing.md }}>
              <AppSectionHeader
                title={`Revolving Credit (${revolving.length})`}
              />
              {revolving.map((debt) => (
                <DebtCardItem
                  key={debt.id}
                  debt={debt}
                  onRecordPayment={(item) => handleOpenPayment(item, "payment")}
                  onMarkPaidOff={(item) => handleOpenPayment(item, "mark_paid")}
                  onSimulateTransfer={(item) => handleOpenSimulator(item)}
                  onEdit={handleOpenEditDebt}
                  onDelete={handleDeleteDebt}
                />
              ))}
            </View>
          )}

          {fixedTerm.length > 0 && (
            <View style={{ marginBottom: spacing.md }}>
              <AppSectionHeader
                title={`Fixed-Term & Instalments (${fixedTerm.length})`}
              />
              {fixedTerm.map((debt) => (
                <DebtCardItem
                  key={debt.id}
                  debt={debt}
                  onRecordPayment={(item) => handleOpenPayment(item, "payment")}
                  onMarkPaidOff={(item) => handleOpenPayment(item, "mark_paid")}
                  onSimulateTransfer={(item) => handleOpenSimulator(item)}
                  onEdit={handleOpenEditDebt}
                  onDelete={handleDeleteDebt}
                />
              ))}
            </View>
          )}
        </View>
      )}

      <DebtFormModal
        visible={isFormVisible}
        editingDebt={editingDebt}
        defaultOwnerScope={viewMode}
        accounts={accounts}
        onClose={() => setIsFormVisible(false)}
        onSaved={() => void reloadCurrentView()}
      />

      <DebtPaymentModal
        visible={isPaymentVisible}
        mode={paymentMode}
        debt={paymentDebt}
        accounts={accounts}
        onClose={() => setIsPaymentVisible(false)}
        onCompleted={() => void reloadCurrentView()}
      />

      <BalanceTransferModal
        visible={isSimulatorVisible}
        debts={activeDebts}
        initialDebt={simulatorDebt}
        onClose={() => setIsSimulatorVisible(false)}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingBottom: 40,
  },
  loading: {
    paddingVertical: 48,
    alignItems: "center",
  },
  viewBar: {
    flexDirection: "row",
    padding: 4,
  },
  viewTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 9,
    minHeight: 40,
  },
  topActionRow: {
    flexDirection: "row",
    gap: 8,
  },
  primaryActionBtn: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    minHeight: 44,
  },
  secondaryActionBtn: {
    flex: 1.3,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 11,
    minHeight: 44,
    borderWidth: 1,
  },
  retryBtn: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
  },
  filterPill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
  },
});
