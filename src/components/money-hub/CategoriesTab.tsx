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
import { CategoriesService } from "../../services/categories/categories";
import { ExpenseNaturesService } from "../../services/categories/expenseNatures";
import { AccountTypesService } from "../../services/accounts/accountTypes";
import { Tags, Trash2, ShieldAlert, Landmark } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { useAuthStore } from "../../store/useAuthStore";

import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { AppSectionHeader } from "../ui/AppSectionHeader";
import { EmptyState } from "../ui/EmptyState";
import { Input } from "../ui/Input";

type TabMode = "categories" | "natures" | "types";

export const CategoriesTab = () => {
  const { colors, spacing, radius } = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const currentUserId = user?.id;

  const [isLoading, setIsLoading] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [natures, setNatures] = useState<any[]>([]);
  const [accountTypes, setAccountTypes] = useState<any[]>([]);

  const [activeMode, setActiveMode] = useState<TabMode>("categories");
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [itemName, setItemName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const fetchAllData = useCallback(async () => {
    setIsLoading(true);
    try {
      const catsData = await CategoriesService.getAll();
      setCategories(catsData || []);

      const naturesData = await ExpenseNaturesService.getAll();
      setNatures(naturesData || []);

      const typesData = await AccountTypesService.getAll();
      setAccountTypes(typesData || []);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchAllData();
    }, [fetchAllData]),
  );

  useRefreshOnAiMutation(fetchAllData);

  const handleOpenModal = (item: any = null) => {
    setEditingItem(item);
    setItemName(item ? item.name : "");
    setIsModalVisible(true);
  };

  const handleSaveItem = async () => {
    if (!itemName.trim()) {
      Alert.alert("Error", "Name is required");
      return;
    }
    setIsSaving(true);
    try {
      if (activeMode === "categories") {
        if (editingItem) {
          await CategoriesService.update({
            id: editingItem.id,
            name: itemName.trim(),
            type: "expense",
          });
          Alert.alert("Success", "Category updated!");
        } else {
          await CategoriesService.create({
            name: itemName.trim(),
            type: "expense",
            icon: "tags",
          });
          Alert.alert("Success", "Category created!");
        }
      } else if (activeMode === "natures") {
        if (editingItem) {
          await ExpenseNaturesService.update({
            id: editingItem.id,
            name: itemName.trim(),
          });
          Alert.alert("Success", "Expense nature updated!");
        } else {
          await ExpenseNaturesService.create({
            name: itemName.trim(),
          });
          Alert.alert("Success", "Expense nature created!");
        }
      } else {
        if (editingItem) {
          await AccountTypesService.update({
            id: editingItem.id,
            name: itemName.trim(),
          });
          Alert.alert("Success", "Account type updated!");
        } else {
          await AccountTypesService.create({
            name: itemName.trim(),
          });
          Alert.alert("Success", "Account type created!");
        }
      }
      setIsModalVisible(false);
      fetchAllData();
    } catch {
      Alert.alert("Error", `Failed to save ${activeMode === "categories" ? "category" : activeMode === "natures" ? "expense nature" : "account type"}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteItem = async () => {
    if (!editingItem) return;
    const label = activeMode === "categories" ? "Category" : activeMode === "natures" ? "Expense Nature" : "Account Type";

    Alert.alert(`Delete ${label}`, `Are you sure you want to delete "${editingItem.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setIsSaving(true);
          try {
            if (activeMode === "categories") {
              await CategoriesService.delete({ id: editingItem.id });
            } else if (activeMode === "natures") {
              await ExpenseNaturesService.delete({ id: editingItem.id });
            } else {
              await AccountTypesService.delete({ id: editingItem.id });
            }
            setIsModalVisible(false);
            fetchAllData();
          } catch {
            Alert.alert("Error", `Failed to delete ${activeMode === "categories" ? "category" : activeMode === "natures" ? "nature" : "type"}`);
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

  const displayedList = activeMode === "categories"
    ? categories.filter((cat) => !currentUserId || cat.user_id === currentUserId)
    : activeMode === "natures"
      ? natures.filter((nat) => !currentUserId || nat.user_id === currentUserId)
      : accountTypes.filter((t) => !currentUserId || t.user_id === currentUserId);

  return (
    <View style={styles.container}>
      {/* Sub-toggle Badges */}
      <View style={[styles.subToggleBar, { backgroundColor: colors.surfaceMuted, borderRadius: radius.md, marginBottom: spacing.md }]}>
        <TouchableOpacity
          onPress={() => setActiveMode("categories")}
          style={[
            styles.subToggleButton,
            activeMode === "categories" && { backgroundColor: colors.surface, ...radius },
          ]}
        >
          <AppText
            variant="caption"
            weight="bold"
            color={activeMode === "categories" ? "primary" : "textSecondary"}
            style={{ fontSize: 11 }}
          >
            Categories
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveMode("natures")}
          style={[
            styles.subToggleButton,
            activeMode === "natures" && { backgroundColor: colors.surface, ...radius },
          ]}
        >
          <AppText
            variant="caption"
            weight="bold"
            color={activeMode === "natures" ? "primary" : "textSecondary"}
            style={{ fontSize: 11 }}
          >
            Natures
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setActiveMode("types")}
          style={[
            styles.subToggleButton,
            activeMode === "types" && { backgroundColor: colors.surface, ...radius },
          ]}
        >
          <AppText
            variant="caption"
            weight="bold"
            color={activeMode === "types" ? "primary" : "textSecondary"}
            style={{ fontSize: 11 }}
          >
            Account Types
          </AppText>
        </TouchableOpacity>
      </View>

      <AppSectionHeader
        title={activeMode === "categories" ? "Expense Categories 🏷️" : activeMode === "natures" ? "Expense Natures ⚙️" : "Account Types 🏦"}
        actionTitle={activeMode === "categories" ? "+ Category" : activeMode === "natures" ? "+ Nature" : "+ Type"}
        onActionPress={() => handleOpenModal()}
      />

      {displayedList.length > 0 ? (
        <View style={styles.chipRow}>
          {displayedList.map((item) => (
            <TouchableOpacity
              key={item.id}
              onPress={() => handleOpenModal(item)}
              style={[
                styles.chip,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                },
              ]}
            >
              {activeMode === "categories" ? (
                <Tags
                  size={14}
                  color={colors.primary}
                  style={{ marginRight: 6 }}
                />
              ) : activeMode === "natures" ? (
                <ShieldAlert
                  size={14}
                  color={colors.primary}
                  style={{ marginRight: 6 }}
                />
              ) : (
                <Landmark
                  size={14}
                  color={colors.primary}
                  style={{ marginRight: 6 }}
                />
              )}
              <AppText variant="caption" weight="bold" color="textPrimary">
                {item.name}
              </AppText>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <EmptyState
          title={activeMode === "categories" ? "No categories found" : activeMode === "natures" ? "No expense natures found" : "No account types found"}
          description={
            activeMode === "categories"
              ? "Create categories to classify your household cash flow."
              : activeMode === "natures"
                ? "Create expense natures (e.g. fixed, variable, essential) to analyze spending constraints."
                : "Create custom account types (e.g. current, savings, vault, credit card) to organize assets."
          }
          buttonTitle={activeMode === "categories" ? "Add Category" : activeMode === "natures" ? "Add Expense Nature" : "Add Account Type"}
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
                {editingItem
                  ? `Edit ${activeMode === "categories" ? "Category" : activeMode === "natures" ? "Expense Nature" : "Account Type"}`
                  : `New ${activeMode === "categories" ? "Category" : activeMode === "natures" ? "Expense Nature" : "Account Type"}`}
              </AppText>
              {editingItem && (
                <TouchableOpacity
                  onPress={handleDeleteItem}
                  style={{ padding: 4 }}
                >
                  <Trash2 color={colors.danger} size={20} />
                </TouchableOpacity>
              )}
            </View>
            <Input
              label={activeMode === "categories" ? "Category Name" : activeMode === "natures" ? "Expense Nature Name" : "Account Type Name"}
              placeholder={activeMode === "categories" ? "e.g. Gym Membership" : activeMode === "natures" ? "e.g. Leisure" : "e.g. Digital Wallet"}
              value={itemName}
              onChangeText={setItemName}
            />
            <View style={styles.modalButtons}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={() => setIsModalVisible(false)}
                style={{ flex: 1, marginRight: spacing.sm }}
              />
              <AppButton
                title={editingItem ? "Update" : "Create"}
                onPress={handleSaveItem}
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
  subToggleBar: {
    flexDirection: "row",
    padding: 4,
    alignItems: "center",
    justifyContent: "space-between",
  },
  subToggleButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  chipRow: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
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
});
