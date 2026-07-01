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
import { CategoriesService } from "../../services/categories";
import { Tags, Trash2 } from "lucide-react-native";
import { useAppTheme } from "../../theme";

import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { AppSectionHeader } from "../ui/AppSectionHeader";
import { EmptyState } from "../ui/EmptyState";
import { Input } from "../ui/Input";

export const CategoriesTab = () => {
  const { colors, spacing, radius } = useAppTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState<any>(null);
  const [catName, setCatName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const fetchCategories = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await CategoriesService.getAll();
      setCategories(data || []);
    } catch (error) {
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchCategories();
    }, [fetchCategories]),
  );

  const handleOpenModal = (category: any = null) => {
    setEditingCategory(category);
    setCatName(category ? category.name : "");
    setIsModalVisible(true);
  };

  const handleSaveCategory = async () => {
    if (!catName.trim()) {
      Alert.alert("Error", "Name is required");
      return;
    }
    setIsSaving(true);
    try {
      if (editingCategory) {
        await CategoriesService.update({
          id: editingCategory.id,
          name: catName.trim(),
          type: "expense",
        });
        Alert.alert("Success", "Category updated!");
      } else {
        await CategoriesService.create({
          name: catName.trim(),
          type: "expense",
          icon: "tags",
        });
        Alert.alert("Success", "Category created!");
      }
      setIsModalVisible(false);
      fetchCategories();
    } catch {
      Alert.alert("Error", "Failed to save category");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteCategory = async () => {
    if (!editingCategory) return;
    Alert.alert("Delete Category", `Delete "${editingCategory.name}"?`, [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          setIsSaving(true);
          try {
            await CategoriesService.delete({ id: editingCategory.id });
            setIsModalVisible(false);
            fetchCategories();
          } catch {
            Alert.alert("Error", "Failed to delete category");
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
        title="Expense Categories 🏷️"
        actionTitle="+ Category"
        onActionPress={() => handleOpenModal()}
      />
      {categories.length > 0 ? (
        <View style={styles.chipRow}>
          {categories.map((cat) => (
            <TouchableOpacity
              key={cat.id}
              onPress={() => handleOpenModal(cat)}
              style={[
                styles.chip,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                },
              ]}
            >
              <Tags
                size={14}
                color={colors.primary}
                style={{ marginRight: 6 }}
              />
              <AppText variant="caption" weight="bold" color="textPrimary">
                {cat.name}
              </AppText>
            </TouchableOpacity>
          ))}
        </View>
      ) : (
        <EmptyState
          title="No categories found"
          description="Create personalized categories to classify your household cash flow."
          buttonTitle="Add Category"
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
                {editingCategory ? "Edit Category" : "New Category"}
              </AppText>
              {editingCategory && (
                <TouchableOpacity
                  onPress={handleDeleteCategory}
                  style={{ padding: 4 }}
                >
                  <Trash2 color={colors.danger} size={20} />
                </TouchableOpacity>
              )}
            </View>
            <Input
              label="Category Name"
              placeholder="e.g. Gym Membership"
              value={catName}
              onChangeText={setCatName}
            />
            <View style={styles.modalButtons}>
              <AppButton
                title="Cancel"
                variant="outline"
                onPress={() => setIsModalVisible(false)}
                style={{ flex: 1, marginRight: spacing.sm }}
              />
              <AppButton
                title={editingCategory ? "Update" : "Create"}
                onPress={handleSaveCategory}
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
