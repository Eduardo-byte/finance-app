import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Modal,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useRefreshOnAiMutation } from "../../hooks/useRefreshOnAiMutation";
import { SavingsService } from "../../services/savings/savings";
import { Trash2, Edit2, Sparkles } from "lucide-react-native";
import { useAppTheme } from "../../theme";

import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { AppCard } from "../ui/AppCard";
import { AppSectionHeader } from "../ui/AppSectionHeader";
import { AppProgressBar } from "../ui/AppProgressBar";
import { AmountText } from "../ui/AmountText";
import { EmptyState } from "../ui/EmptyState";
import { Input } from "../ui/Input";

export const SavingsTab = () => {
  const { colors, spacing, radius } = useAppTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [savingGoals, setSavingGoals] = useState<any[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingGoal, setEditingGoal] = useState<any>(null);
  const [goalName, setGoalName] = useState("");
  const [goalTarget, setGoalTarget] = useState("");
  const [goalCurrent, setGoalCurrent] = useState("0");
  const [goalColor, setGoalColor] = useState("#10b981");
  const [isSaving, setIsSaving] = useState(false);

  const [isContributeVisible, setIsContributeVisible] = useState(false);
  const [selectedGoal, setSelectedGoal] = useState<any>(null);
  const [contribAmount, setContribAmount] = useState("");
  const [isContributing, setIsContributing] = useState(false);

  const fetchGoals = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await SavingsService.getAll();
      setSavingGoals(data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchGoals();
    }, [fetchGoals]),
  );

  useRefreshOnAiMutation(fetchGoals);

  const handleOpenModal = (goal: any = null) => {
    if (goal) {
      setEditingGoal(goal);
      setGoalName(goal.name);
      setGoalTarget(goal.target_amount.toString());
      setGoalCurrent(goal.current_amount.toString());
      setGoalColor(goal.color || "#10b981");
    } else {
      setEditingGoal(null);
      setGoalName("");
      setGoalTarget("");
      setGoalCurrent("0");
      setGoalColor("#10b981");
    }
    setIsModalVisible(true);
  };

  const handleSaveGoal = async () => {
    if (!goalName.trim()) {
      Alert.alert("Error", "Name is required");
      return;
    }
    const parsedTarget = parseFloat(goalTarget) || 0;
    const parsedCurrent = parseFloat(goalCurrent) || 0;

    setIsSaving(true);
    try {
      const payload = {
        id: editingGoal?.id,
        name: goalName.trim(),
        target_amount: parsedTarget,
        current_amount: parsedCurrent,
        color: goalColor,
      };

      if (editingGoal) {
        await SavingsService.update(payload);
      } else {
        await SavingsService.create(payload);
      }
      setIsModalVisible(false);
      fetchGoals();
    } catch {
      Alert.alert("Error", "Failed to save savings pot.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteGoal = async () => {
    if (!editingGoal) return;
    Alert.alert("Delete Pot", `Delete "${editingGoal.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setIsSaving(true);
          try {
            await SavingsService.delete({ id: editingGoal.id });
            setIsModalVisible(false);
            fetchGoals();
          } catch {
            Alert.alert("Error", "Failed to delete pot.");
          } finally {
            setIsSaving(false);
          }
        },
      },
    ]);
  };

  const handleOpenContribute = (goal: any) => {
    setSelectedGoal(goal);
    setContribAmount("");
    setIsContributeVisible(true);
  };

  const handleSaveContribution = async () => {
    const amount = parseFloat(contribAmount) || 0;
    if (amount <= 0) {
      Alert.alert("Error", "Enter a valid amount");
      return;
    }

    setIsContributing(true);
    try {
      await SavingsService.update({
        ...selectedGoal,
        current_amount: selectedGoal.current_amount + amount,
      });
      setIsContributeVisible(false);
      fetchGoals();
    } catch {
      Alert.alert("Error", "Failed to save contribution");
    } finally {
      setIsContributing(false);
    }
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
        title="Savings Goals 🏺"
        actionTitle="+ Pot"
        onActionPress={() => handleOpenModal()}
      />
      {savingGoals.length > 0 ? (
        savingGoals.map((goal) => {
          const ratio =
            goal.target_amount > 0
              ? goal.current_amount / goal.target_amount
              : 0;
          const percent = Math.min(100, Math.round(ratio * 100));

          return (
            <AppCard key={goal.id} variant="default" style={styles.card}>
              <View style={styles.cardHeader}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View
                    style={[
                      styles.colorDot,
                      { backgroundColor: goal.color || "#10b981" },
                    ]}
                  />
                  <AppText variant="cardTitle" weight="bold">
                    {goal.name}
                  </AppText>
                </View>
                <TouchableOpacity
                  onPress={() => handleOpenModal(goal)}
                  style={{ padding: 4 }}
                >
                  <Edit2 size={16} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <View style={styles.pricingRow}>
                <View>
                  <AppText variant="caption" color="textSecondary">
                    Saved / Target
                  </AppText>
                  <View
                    style={{ flexDirection: "row", alignItems: "baseline" }}
                  >
                    <AmountText
                      value={goal.current_amount}
                      showSign={false}
                      weight="bold"
                    />
                    <AppText variant="body" color="textSecondary">
                      {" "}
                      of{" "}
                    </AppText>
                    <AmountText
                      value={goal.target_amount}
                      showSign={false}
                      style={{ color: colors.textSecondary }}
                      weight="medium"
                    />
                  </View>
                </View>
                <View style={{ alignItems: "flex-end" }}>
                  <AppText variant="caption" color="textSecondary">
                    Progress
                  </AppText>
                  <AppText variant="body" weight="bold">
                    {percent}%
                  </AppText>
                </View>
              </View>
              <AppProgressBar
                progress={ratio}
                autoColor
                style={{ marginVertical: spacing.xs }}
              />
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginTop: spacing.xs,
                }}
              >
                <AppText variant="caption" color="textSecondary">
                  {percent >= 100
                    ? "🎉 Goal Achieved!"
                    : `£${(goal.target_amount - goal.current_amount).toFixed(2)} left`}
                </AppText>
                <TouchableOpacity
                  onPress={() => handleOpenContribute(goal)}
                  style={[
                    styles.contributeBtn,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderColor: colors.border,
                      borderRadius: radius.sm,
                    },
                  ]}
                >
                  <Sparkles size={12} color={colors.accent} />
                  <AppText
                    variant="caption"
                    weight="bold"
                    color="accent"
                    style={{ marginLeft: 4 }}
                  >
                    Contribute
                  </AppText>
                </TouchableOpacity>
              </View>
            </AppCard>
          );
        })
      ) : (
        <EmptyState
          title="No savings pots set"
          description="Configure savings targets to track your joint or personal pots."
          buttonTitle="Add Savings Pot"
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
                {editingGoal ? "Edit Savings Pot" : "New Savings Pot"}
              </AppText>
              {editingGoal && (
                <TouchableOpacity
                  onPress={handleDeleteGoal}
                  style={{ padding: 4 }}
                >
                  <Trash2 color={colors.danger} size={20} />
                </TouchableOpacity>
              )}
            </View>
            <Input
              label="Pot Name"
              placeholder="e.g. Holiday in Portugal"
              value={goalName}
              onChangeText={setGoalName}
            />
            <Input
              label="Target Amount (£)"
              placeholder="0.00"
              keyboardType="numeric"
              value={goalTarget}
              onChangeText={setGoalTarget}
            />
            <Input
              label="Current Saved (£)"
              placeholder="0.00"
              keyboardType="numeric"
              value={goalCurrent}
              onChangeText={setGoalCurrent}
            />

            <View style={{ marginBottom: spacing.md }}>
              <AppText
                variant="caption"
                weight="bold"
                color="textSecondary"
                style={{ marginBottom: spacing.xs }}
              >
                Color Theme
              </AppText>
              <View style={{ flexDirection: "row", gap: 12 }}>
                {["#10b981", "#3b82f6", "#f59e0b", "#ec4899", "#8b5cf6"].map(
                  (color) => (
                    <TouchableOpacity
                      key={color}
                      style={[
                        styles.colorSelect,
                        {
                          backgroundColor: color,
                          borderColor:
                            goalColor === color
                              ? colors.textPrimary
                              : "transparent",
                          borderWidth: 2,
                          borderRadius: 16,
                        },
                      ]}
                      onPress={() => setGoalColor(color)}
                    />
                  ),
                )}
              </View>
            </View>

            <View style={styles.modalButtons}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={() => setIsModalVisible(false)}
                style={{ flex: 1, marginRight: spacing.sm }}
              />
              <AppButton
                title={editingGoal ? "Update" : "Create"}
                onPress={handleSaveGoal}
                isLoading={isSaving}
                style={{ flex: 1 }}
              />
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        visible={isContributeVisible}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View
            style={[
              styles.modalContent,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <View style={styles.modalHeader}>
              <AppText variant="sectionTitle" weight="bold">
                Contribute to {selectedGoal?.name}
              </AppText>
            </View>
            <Input
              label="Contribution Amount (£)"
              placeholder="0.00"
              keyboardType="numeric"
              value={contribAmount}
              onChangeText={setContribAmount}
            />
            <View style={styles.modalButtons}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={() => setIsContributeVisible(false)}
                style={{ flex: 1, marginRight: spacing.sm }}
              />
              <AppButton
                title="Contribute"
                onPress={handleSaveContribution}
                isLoading={isContributing}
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
  modalButtons: { flexDirection: "row", marginTop: 20 },
  colorDot: { width: 12, height: 12, borderRadius: 6, marginRight: 8 },
  colorSelect: { width: 32, height: 32 },
  contributeBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
});
