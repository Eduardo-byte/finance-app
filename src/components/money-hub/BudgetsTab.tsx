import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Alert,
  Modal,
  ScrollView,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useRefreshOnAiMutation } from "../../hooks/useRefreshOnAiMutation";
import { BudgetsService } from "../../services/budgets/budgets";
import { CategoriesService } from "../../services/categories/categories";
import { TransactionsService } from "../../services/transactions/transactions";
import { Flame, CheckCircle, AlertTriangle, Trash2 } from "lucide-react-native";
import { useAppTheme } from "../../theme";

import { AppText } from "../ui/AppText";
import { AppSectionHeader } from "../ui/AppSectionHeader";
import { EmptyState } from "../ui/EmptyState";
import { AppCard } from "../ui/AppCard";
import { AppProgressBar } from "../ui/AppProgressBar";
import { AmountText } from "../ui/AmountText";
import { Input } from "../ui/Input";
import { AppButton } from "../ui/AppButton";

export const BudgetsTab = () => {
  const { colors, spacing, radius } = useAppTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [budgets, setBudgets] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingBudget, setEditingBudget] = useState<any>(null);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [budgetAmount, setBudgetAmount] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const currentDate = new Date();
  const currentMonth = currentDate.getMonth() + 1;
  const currentYear = currentDate.getFullYear();

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const budgetsData = await BudgetsService.getAll();
      const cats = await CategoriesService.getAll();
      const txs = await TransactionsService.getAll({
        month: currentMonth.toString(),
        year: currentYear.toString(),
      });
      setBudgets(budgetsData || []);
      setCategories((cats || []).filter((c: any) => c.type === "expense"));
      setTransactions(txs || []);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, [currentMonth, currentYear]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  useRefreshOnAiMutation(loadData);
  const handleOpenModal = (budget: any = null) => {
    if (budget) {
      setEditingBudget(budget);
      setSelectedCategory(budget.category_id);
      setBudgetAmount(budget.amount.toString());
    } else {
      setEditingBudget(null);
      setSelectedCategory("");
      setBudgetAmount("");
    }
    setIsModalVisible(true);
  };

  const handleSaveBudget = async () => {
    if (!selectedCategory) {
      Alert.alert("Error", "Select a category.");
      return;
    }
    const parsedAmount = parseFloat(budgetAmount) || 0;
    if (parsedAmount <= 0) {
      Alert.alert("Error", "Enter a valid amount.");
      return;
    }

    setIsSaving(true);
    try {
      if (editingBudget) {
        await BudgetsService.update({
          id: editingBudget.id,
          amount: parsedAmount,
        });
      } else {
        await BudgetsService.create({
          category_id: selectedCategory,
          amount: parsedAmount,
          month: currentMonth,
          year: currentYear,
        });
      }
      setIsModalVisible(false);
      loadData();
    } catch {
      Alert.alert("Error", "Failed to save budget.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteBudget = async () => {
    if (!editingBudget) return;
    Alert.alert("Delete Budget", "Delete this budget limits cap?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setIsSaving(true);
          try {
            await BudgetsService.delete({ id: editingBudget.id });
            setIsModalVisible(false);
            loadData();
          } catch {
            Alert.alert("Error", "Failed to delete budget.");
          } finally {
            setIsSaving(false);
          }
        },
      },
    ]);
  };

  if (isLoading)
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );

  return (
    <View style={styles.container}>
      <AppSectionHeader
        title="Category Budgets 🔥"
        actionTitle="+ Budget"
        onActionPress={() => handleOpenModal()}
      />
      {budgets.length > 0 ? (
        budgets.map((item) => {
          const catTxs = transactions.filter(
            (t) => t.category_id === item.category_id && t.type === "expense",
          );
          const spent = catTxs.reduce((sum, t) => sum + Math.abs(t.amount), 0);
          const remaining = item.amount - spent;
          const progress = item.amount > 0 ? spent / item.amount : 0;

          let badgeVariant: "success" | "warning" | "danger" = "success";
          let statusLabel = "On Track";
          let statusIcon = <CheckCircle size={16} color={colors.success} />;

          if (progress > 1.0) {
            badgeVariant = "danger";
            statusLabel = "Over Budget";
            statusIcon = <Flame size={16} color={colors.danger} />;
          } else if (progress > 0.8) {
            badgeVariant = "warning";
            statusLabel = "Near Limit";
            statusIcon = <AlertTriangle size={16} color={colors.warning} />;
          }

          return (
            <TouchableOpacity
              key={item.id}
              onPress={() => handleOpenModal(item)}
              activeOpacity={0.85}
            >
              <AppCard
                variant="elevated"
                accentBorder={badgeVariant}
                style={styles.card}
              >
                <View style={styles.cardHeader}>
                  <AppText variant="cardTitle" weight="bold">
                    {item.categories?.name || "Category"}
                  </AppText>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    {statusIcon}
                    <AppText
                      variant="caption"
                      weight="bold"
                      color={badgeVariant}
                      style={{ marginLeft: 4 }}
                    >
                      {statusLabel}
                    </AppText>
                  </View>
                </View>
                <View style={styles.pricingRow}>
                  <View>
                    <AppText variant="caption" color="textSecondary">
                      Spent / Limit
                    </AppText>
                    <View
                      style={{ flexDirection: "row", alignItems: "baseline" }}
                    >
                      <AmountText
                        value={spent}
                        showSign={false}
                        weight="bold"
                      />
                      <AppText variant="body" color="textSecondary">
                        {" "}
                        of{" "}
                      </AppText>
                      <AmountText
                        value={item.amount}
                        showSign={false}
                        style={{ color: colors.textSecondary }}
                        weight="medium"
                      />
                    </View>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <AppText variant="caption" color="textSecondary">
                      Remaining
                    </AppText>
                    <AmountText
                      value={remaining}
                      showSign={remaining < 0}
                      type={remaining >= 0 ? "positive" : "negative"}
                      weight="bold"
                    />
                  </View>
                </View>
                <AppProgressBar
                  progress={progress}
                  autoColor
                  style={{ marginVertical: spacing.xs }}
                />
                <AppText variant="caption" color="textSecondary">
                  {catTxs.length} transaction{catTxs.length === 1 ? "" : "s"}
                </AppText>
              </AppCard>
            </TouchableOpacity>
          );
        })
      ) : (
        <EmptyState
          title="No budgets set"
          description="Configure spending caps for monthly categories."
          buttonTitle="Add Budget"
          onButtonPress={() => handleOpenModal()}
        />
      )}
      <Modal visible={isModalVisible} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.modalHeader}>
              <AppText variant="sectionTitle" weight="bold">
                {editingBudget ? "Edit Budget" : "New Budget"}
              </AppText>
              {editingBudget && (
                <TouchableOpacity
                  onPress={handleDeleteBudget}
                  style={{ padding: 4 }}
                >
                  <Trash2 color={colors.danger} size={20} />
                </TouchableOpacity>
              )}
            </View>
            {!editingBudget && (
              <View style={{ marginBottom: spacing.md }}>
                <AppText
                  variant="caption"
                  weight="bold"
                  color="textSecondary"
                  style={{ marginBottom: spacing.xs }}
                >
                  Category
                </AppText>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{ gap: 8 }}
                >
                  {categories
                    .filter((c) => !budgets.some((b) => b.category_id === c.id))
                    .map((cat) => (
                      <TouchableOpacity
                        key={cat.id}
                        style={[
                          styles.chip,
                          {
                            backgroundColor:
                              selectedCategory === cat.id
                                ? colors.primary
                                : colors.surfaceMuted,
                            borderColor: colors.border,
                            borderRadius: radius.md,
                          },
                        ]}
                        onPress={() => setSelectedCategory(cat.id)}
                      >
                        <AppText
                          variant="caption"
                          weight="bold"
                          color={
                            selectedCategory === cat.id
                              ? "white"
                              : "textSecondary"
                          }
                        >
                          {cat.name}
                        </AppText>
                      </TouchableOpacity>
                    ))}
                </ScrollView>
              </View>
            )}
            <Input
              label="Monthly Limit Target (£)"
              placeholder="0.00"
              keyboardType="numeric"
              value={budgetAmount}
              onChangeText={setBudgetAmount}
            />
            <View style={styles.modalButtons}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={() => setIsModalVisible(false)}
                style={{ flex: 1, marginRight: spacing.sm }}
              />
              <AppButton
                title={editingBudget ? "Update" : "Create"}
                onPress={handleSaveBudget}
                isLoading={isSaving}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 20 },
  loading: {
    paddingVertical: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  card: { marginBottom: 14, padding: 14 },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  pricingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 10,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderWidth: 1,
    padding: 24,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  chip: { paddingVertical: 8, paddingHorizontal: 12, borderWidth: 1 },
  modalButtons: { flexDirection: "row", marginTop: 20 },
});
