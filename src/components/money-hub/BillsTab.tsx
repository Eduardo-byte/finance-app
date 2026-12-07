import React, { useState, useCallback } from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  Modal,
  TouchableOpacity,
  Alert,
  ScrollView,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { useRefreshOnAiMutation } from "../../hooks/useRefreshOnAiMutation";
import { RecurringService } from "../../services/transactions/recurring";
import { CategoriesService } from "../../services/categories/categories";
import { AccountsService } from "../../services/accounts/accounts";
import { Calendar, Trash2 } from "lucide-react-native";
import { useAppTheme } from "../../theme";

import { AppText } from "../ui/AppText";
import { AppSectionHeader } from "../ui/AppSectionHeader";
import { EmptyState } from "../ui/EmptyState";
import { AppCard } from "../ui/AppCard";
import { AmountText } from "../ui/AmountText";
import { Input } from "../ui/Input";
import { AppButton } from "../ui/AppButton";

export const BillsTab = () => {
  const { colors, spacing, radius } = useAppTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [bills, setBills] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [billNote, setBillNote] = useState("");
  const [billAmount, setBillAmount] = useState("");
  const [selectedAccount, setSelectedAccount] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [frequency, setFrequency] = useState("monthly");
  const [isSaving, setIsSaving] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const bData = await RecurringService.getAll();
      const accData = await AccountsService.getAll();
      const catData = await CategoriesService.getAll();
      setBills(bData || []);
      setAccounts(accData || []);
      setCategories((catData || []).filter((c: any) => c.type === "expense"));
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [loadData]),
  );

  useRefreshOnAiMutation(loadData);

  const handleCreateBill = async () => {
    if (!billNote.trim()) {
      Alert.alert("Error", "Enter a bill name");
      return;
    }
    if (!selectedAccount) {
      Alert.alert("Error", "Select an account");
      return;
    }
    const parsedAmount = parseFloat(billAmount) || 0;
    if (parsedAmount <= 0) {
      Alert.alert("Error", "Enter a valid amount");
      return;
    }

    setIsSaving(true);
    try {
      const payload = {
        account_id: selectedAccount,
        category_id: selectedCategory || null,
        amount: parsedAmount,
        type: "expense",
        expense_nature: "subscription",
        note: billNote.trim(),
        frequency,
        next_run_date: new Date(
          new Date().getFullYear(),
          new Date().getMonth() + 1,
          15,
        )
          .toISOString()
          .split("T")[0],
        is_active: true,
      };

      await RecurringService.create(payload as any);

      setIsModalVisible(false);
      setBillNote("");
      setBillAmount("");
      setSelectedAccount("");
      setSelectedCategory("");
      setFrequency("monthly");
      loadData();
      Alert.alert("Success", "Recurring bill added successfully!");
    } catch {
      Alert.alert("Error", "Failed to save bill");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteBill = async (id: string, name: string) => {
    Alert.alert("Cancel Bill Tracker", `Stop tracking "${name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setIsLoading(true);
          try {
            await RecurringService.delete(id);
            loadData();
          } catch {
            Alert.alert("Error", "Failed to delete bill");
          } finally {
            setIsLoading(false);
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
        title="Monthly Bills 📅"
        actionTitle="+ Bill"
        onActionPress={() => setIsModalVisible(true)}
      />
      {bills.length > 0 ? (
        bills.map((bill) => (
          <AppCard key={bill.id} variant="default" style={styles.card}>
            <View style={styles.cardRow}>
              <View style={styles.iconContainer}>
                <Calendar size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1, marginLeft: spacing.sm }}>
                <AppText variant="body" weight="bold">
                  {bill.note || "Recurring Bill"}
                </AppText>
                <AppText
                  variant="caption"
                  color="textSecondary"
                  style={{ textTransform: "capitalize" }}
                >
                  Every {bill.frequency}
                </AppText>
              </View>
              <View
                style={{ alignItems: "center", flexDirection: "row", gap: 12 }}
              >
                <AmountText value={bill.amount} weight="bold" />
                <TouchableOpacity
                  onPress={() => handleDeleteBill(bill.id, bill.note)}
                  style={{ padding: 4 }}
                >
                  <Trash2 size={16} color={colors.danger} />
                </TouchableOpacity>
              </View>
            </View>
          </AppCard>
        ))
      ) : (
        <EmptyState
          title="No recurring bills"
          description="Log utilities, rent or Netflix trackers here."
          buttonTitle="Add Recurring Bill"
          onButtonPress={() => setIsModalVisible(true)}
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
                New Recurring Bill 📅
              </AppText>
            </View>
            <Input
              label="Bill Name / Subscription"
              placeholder="e.g. Netflix, Rent, Utility"
              value={billNote}
              onChangeText={setBillNote}
            />

            <View style={{ marginBottom: spacing.md }}>
              <AppText
                variant="caption"
                weight="bold"
                color="textSecondary"
                style={{ marginBottom: spacing.xs }}
              >
                Linked Bank Account
              </AppText>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8 }}
              >
                {accounts.map((acc) => (
                  <TouchableOpacity
                    key={acc.id}
                    style={[
                      styles.chip,
                      {
                        backgroundColor:
                          selectedAccount === acc.id
                            ? colors.primary
                            : colors.surfaceMuted,
                        borderColor: colors.border,
                        borderRadius: radius.md,
                      },
                    ]}
                    onPress={() => setSelectedAccount(acc.id)}
                  >
                    <AppText
                      variant="caption"
                      weight="bold"
                      color={
                        selectedAccount === acc.id ? "white" : "textSecondary"
                      }
                    >
                      {acc.name}
                    </AppText>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <View style={{ marginBottom: spacing.md }}>
              <AppText
                variant="caption"
                weight="bold"
                color="textSecondary"
                style={{ marginBottom: spacing.xs }}
              >
                Category (Optional)
              </AppText>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8 }}
              >
                {categories.map((cat) => (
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
                        selectedCategory === cat.id ? "white" : "textSecondary"
                      }
                    >
                      {cat.name}
                    </AppText>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            <Input
              label="Monthly Amount (£)"
              placeholder="0.00"
              keyboardType="numeric"
              value={billAmount}
              onChangeText={setBillAmount}
            />

            <View style={{ marginBottom: spacing.md }}>
              <AppText
                variant="caption"
                weight="bold"
                color="textSecondary"
                style={{ marginBottom: spacing.xs }}
              >
                Billing Frequency
              </AppText>
              <View style={{ flexDirection: "row", gap: 8 }}>
                {["monthly", "weekly", "yearly"].map((freq) => (
                  <TouchableOpacity
                    key={freq}
                    style={[
                      styles.chip,
                      {
                        backgroundColor:
                          frequency === freq
                            ? colors.primary
                            : colors.surfaceMuted,
                        borderColor: colors.border,
                        borderRadius: radius.md,
                        flex: 1,
                        alignItems: "center",
                      },
                    ]}
                    onPress={() => setFrequency(freq)}
                  >
                    <AppText
                      variant="caption"
                      weight="bold"
                      color={frequency === freq ? "white" : "textSecondary"}
                      style={{ textTransform: "capitalize" }}
                    >
                      {freq}
                    </AppText>
                  </TouchableOpacity>
                ))}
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
                title="Save Bill"
                onPress={handleCreateBill}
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
  card: { marginBottom: 12, padding: 14 },
  cardRow: { flexDirection: "row", alignItems: "center" },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F0F9FF",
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
