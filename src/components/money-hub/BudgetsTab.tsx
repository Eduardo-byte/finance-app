import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { RefreshCw } from "lucide-react-native";
import { useRefreshOnAiMutation } from "../../hooks/useRefreshOnAiMutation";
import {
  BudgetRecord,
  BudgetsService,
} from "../../services/budgets/budgets";
import {
  TemporaryBudgetAffordability,
  TemporaryBudgetPlan,
  TemporaryBudgetsService,
} from "../../services/budgets/temporaryBudgets";
import {
  CategoriesService,
  CategoryRecord,
} from "../../services/categories/categories";
import { TransactionsService } from "../../services/transactions/transactions";
import {
  BudgetTransactionRef,
  calculateBudgetUsage,
  formatShortMonthYear,
  stepMonthYear,
  summarizeBudgetsTotals,
} from "../../utils/budgetMetrics";
import { useAppTheme } from "../../theme";

import { AppText } from "../ui/AppText";
import { AppSectionHeader } from "../ui/AppSectionHeader";
import { EmptyState } from "../ui/EmptyState";
import { AppCard } from "../ui/AppCard";
import { BudgetCardItem } from "./BudgetCardItem";
import { BudgetFormModal } from "./BudgetFormModal";
import {
  BudgetScopeFilter,
  MonthlyBudgetsControls,
} from "./MonthlyBudgetsControls";
import { HolidayPlansSection } from "./HolidayPlansSection";
import { HolidayPlanModal } from "./HolidayPlanModal";

type BudgetsSubView = "monthly" | "holiday";

export const BudgetsTab = () => {
  const { colors, spacing, radius } = useAppTheme();

  const now = new Date();
  const todayMonth = now.getMonth() + 1;
  const todayYear = now.getFullYear();

  const [activeView, setActiveView] = useState<BudgetsSubView>("monthly");
  const [selectedMonth, setSelectedMonth] = useState(todayMonth);
  const [selectedYear, setSelectedYear] = useState(todayYear);
  const [scopeFilter, setScopeFilter] = useState<BudgetScopeFilter>("all");

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [budgets, setBudgets] = useState<BudgetRecord[]>([]);
  const [transactions, setTransactions] = useState<BudgetTransactionRef[]>([]);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [holidayPlans, setHolidayPlans] = useState<TemporaryBudgetPlan[]>([]);
  const [affordabilityByPlanId, setAffordabilityByPlanId] = useState<
    Record<string, TemporaryBudgetAffordability>
  >({});

  const [isBudgetModalVisible, setIsBudgetModalVisible] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetRecord | null>(null);
  const [isHolidayModalVisible, setIsHolidayModalVisible] = useState(false);
  const [editingHolidayPlan, setEditingHolidayPlan] =
    useState<TemporaryBudgetPlan | null>(null);

  const mountedRef = useRef(true);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadData = useCallback(async (month: number, year: number) => {
    const requestId = ++requestSeqRef.current;
    try {
      const [budgetsData, catsData, txsData, plansResult] = await Promise.all([
        BudgetsService.getAll({ month, year }),
        CategoriesService.getAll(),
        TransactionsService.getAll({
          month: String(month),
          year: String(year),
        }),
        TemporaryBudgetsService.getAll().catch(() => [] as TemporaryBudgetPlan[]),
      ]);

      if (!mountedRef.current || requestId !== requestSeqRef.current) return;

      const normalizedBudgets = Array.isArray(budgetsData) ? budgetsData : [];
      const normalizedPlans = Array.isArray(plansResult) ? plansResult : [];

      setBudgets(normalizedBudgets);
      setCategories(
        (Array.isArray(catsData) ? catsData : []).filter(
          (cat) => cat.type === "expense",
        ),
      );
      setTransactions(
        Array.isArray(txsData) ? (txsData as BudgetTransactionRef[]) : [],
      );
      setHolidayPlans(normalizedPlans);
      setLoadError(null);

      if (normalizedPlans.length > 0) {
        const affordabilityResults = await Promise.allSettled(
          normalizedPlans.map((plan) =>
            TemporaryBudgetsService.getAffordability(plan.id),
          ),
        );
        if (!mountedRef.current || requestId !== requestSeqRef.current) return;

        const nextMap: Record<string, TemporaryBudgetAffordability> = {};
        affordabilityResults.forEach((result, index) => {
          if (result.status === "fulfilled" && result.value) {
            nextMap[normalizedPlans[index].id] = result.value;
          }
        });
        setAffordabilityByPlanId(nextMap);
      } else {
        setAffordabilityByPlanId({});
      }
    } catch (error) {
      if (!mountedRef.current || requestId !== requestSeqRef.current) return;
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't load your budgets right now.";
      setLoadError(message);
    } finally {
      if (mountedRef.current && requestId === requestSeqRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const reloadCurrentPeriod = useCallback(() => {
    return loadData(selectedMonth, selectedYear);
  }, [loadData, selectedMonth, selectedYear]);

  useFocusEffect(
    useCallback(() => {
      reloadCurrentPeriod();
    }, [reloadCurrentPeriod]),
  );

  useRefreshOnAiMutation(reloadCurrentPeriod);

  const handleStepMonth = (delta: number) => {
    const next = stepMonthYear(selectedMonth, selectedYear, delta);
    setSelectedMonth(next.month);
    setSelectedYear(next.year);
  };

  const filteredBudgets = budgets.filter((item) => {
    if (scopeFilter === "shared") return Boolean(item.is_shared);
    if (scopeFilter === "personal") return !item.is_shared;
    return true;
  });

  const totals = summarizeBudgetsTotals(filteredBudgets, transactions);
  const isCurrentPeriod =
    selectedMonth === todayMonth && selectedYear === todayYear;

  if (isLoading && budgets.length === 0 && holidayPlans.length === 0) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.subViewBar,
          {
            backgroundColor: colors.surfaceMuted,
            borderRadius: radius.md,
            marginBottom: spacing.md,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => setActiveView("monthly")}
          style={[
            styles.subViewTab,
            { borderRadius: radius.sm },
            activeView === "monthly" && { backgroundColor: colors.surface },
          ]}
        >
          <AppText
            variant="caption"
            weight="bold"
            color={activeView === "monthly" ? "primary" : "textSecondary"}
          >
            Monthly Budgets
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveView("holiday")}
          style={[
            styles.subViewTab,
            { borderRadius: radius.sm },
            activeView === "holiday" && { backgroundColor: colors.surface },
          ]}
        >
          <AppText
            variant="caption"
            weight="bold"
            color={activeView === "holiday" ? "primary" : "textSecondary"}
          >
            Holiday Plans ({holidayPlans.length})
          </AppText>
        </TouchableOpacity>
      </View>

      {loadError ? (
        <TouchableOpacity activeOpacity={0.8} onPress={reloadCurrentPeriod}>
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

      {activeView === "monthly" ? (
        <View>
          <MonthlyBudgetsControls
            selectedMonth={selectedMonth}
            selectedYear={selectedYear}
            isCurrentPeriod={isCurrentPeriod}
            scopeFilter={scopeFilter}
            totals={totals}
            hasBudgets={filteredBudgets.length > 0}
            onStepMonth={handleStepMonth}
            onChangeScopeFilter={setScopeFilter}
          />

          <AppSectionHeader
            title="Monthly Budgets"
            actionTitle="+ Budget"
            onActionPress={() => {
              setEditingBudget(null);
              setIsBudgetModalVisible(true);
            }}
          />

          {filteredBudgets.length > 0 ? (
            filteredBudgets.map((item) => (
              <BudgetCardItem
                key={item.id}
                budget={item}
                usage={calculateBudgetUsage(item, transactions)}
                selectedMonth={selectedMonth}
                selectedYear={selectedYear}
                onPress={() => {
                  setEditingBudget(item);
                  setIsBudgetModalVisible(true);
                }}
              />
            ))
          ) : (
            <EmptyState
              title={`No budgets for ${formatShortMonthYear(selectedMonth, selectedYear)}`}
              description="Set category limits for this month to track fixed and variable spending."
              buttonTitle="Add Budget"
              onButtonPress={() => {
                setEditingBudget(null);
                setIsBudgetModalVisible(true);
              }}
            />
          )}
        </View>
      ) : (
        <HolidayPlansSection
          plans={holidayPlans}
          affordabilityByPlanId={affordabilityByPlanId}
          onCreatePlan={() => {
            setEditingHolidayPlan(null);
            setIsHolidayModalVisible(true);
          }}
          onEditPlan={(plan) => {
            setEditingHolidayPlan(plan);
            setIsHolidayModalVisible(true);
          }}
        />
      )}

      <BudgetFormModal
        visible={isBudgetModalVisible}
        editingBudget={editingBudget}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
        categories={categories}
        existingBudgetsForMonth={budgets}
        onClose={() => setIsBudgetModalVisible(false)}
        onSaved={reloadCurrentPeriod}
      />

      <HolidayPlanModal
        visible={isHolidayModalVisible}
        editingPlan={editingHolidayPlan}
        selectedMonth={selectedMonth}
        selectedYear={selectedYear}
        categories={categories}
        onClose={() => setIsHolidayModalVisible(false)}
        onSaved={reloadCurrentPeriod}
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
  subViewBar: {
    flexDirection: "row",
    padding: 4,
    gap: 4,
  },
  subViewTab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
  },
});
