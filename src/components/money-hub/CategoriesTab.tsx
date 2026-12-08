import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  Tags,
  ShieldAlert,
  Landmark,
  Users,
  RefreshCw,
} from "lucide-react-native";
import { useRefreshOnAiMutation } from "../../hooks/useRefreshOnAiMutation";
import {
  CategoriesService,
  CategoryRecord,
} from "../../services/categories/categories";
import { ExpenseNaturesService } from "../../services/categories/expenseNatures";
import { AccountTypesService } from "../../services/accounts/accountTypes";
import { useAppTheme } from "../../theme";
import { useAuthStore } from "../../store/useAuthStore";

import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppBadge } from "../ui/AppBadge";
import { AppSectionHeader } from "../ui/AppSectionHeader";
import { EmptyState } from "../ui/EmptyState";
import {
  CategoryItemModal,
  CategoryTabMode,
  EditableTaxonomyItem,
} from "./CategoryItemModal";

type CategoryTypeFilter = "all" | "expense" | "income";

function formatCategoryMeta(category: CategoryRecord): string {
  if (category.type === "income") {
    return "Income";
  }
  const kind =
    category.default_expense_kind === "fixed" ? "Fixed" : "Variable";
  const priority =
    category.default_priority === "essential" ? "Essential" : "Discretionary";
  return `${kind} • ${priority}`;
}

export const CategoriesTab = () => {
  const { colors, spacing, radius } = useAppTheme();
  const user = useAuthStore((state) => state.user);
  const currentUserId = user?.id;

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [categories, setCategories] = useState<CategoryRecord[]>([]);
  const [natures, setNatures] = useState<EditableTaxonomyItem[]>([]);
  const [accountTypes, setAccountTypes] = useState<EditableTaxonomyItem[]>([]);

  const [activeMode, setActiveMode] = useState<CategoryTabMode>("categories");
  const [typeFilter, setTypeFilter] = useState<CategoryTypeFilter>("all");
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<EditableTaxonomyItem | null>(
    null,
  );
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const fetchAllData = useCallback(async () => {
    try {
      const [catsData, naturesData, typesData] = await Promise.all([
        CategoriesService.getAll(),
        ExpenseNaturesService.getAll(),
        AccountTypesService.getAll(),
      ]);
      if (!mountedRef.current) return;
      setCategories(Array.isArray(catsData) ? catsData : []);
      setNatures(Array.isArray(naturesData) ? naturesData : []);
      setAccountTypes(Array.isArray(typesData) ? typesData : []);
      setLoadError(null);
    } catch (error) {
      if (!mountedRef.current) return;
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't load categories right now.";
      setLoadError(message);
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchAllData();
    }, [fetchAllData]),
  );

  useRefreshOnAiMutation(fetchAllData);

  const handleOpenModal = (item: EditableTaxonomyItem | null = null) => {
    setEditingItem(item);
    setIsModalVisible(true);
  };

  if (isLoading && categories.length === 0 && natures.length === 0) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  }

  const rawItems: EditableTaxonomyItem[] =
    activeMode === "categories"
      ? categories.filter((cat) =>
          typeFilter === "all" ? true : cat.type === typeFilter,
        )
      : activeMode === "natures"
        ? natures
        : accountTypes;

  const myItems = rawItems.filter(
    (item) => !currentUserId || !item.user_id || item.user_id === currentUserId,
  );
  const partnerItems = rawItems.filter(
    (item) => Boolean(currentUserId && item.user_id && item.user_id !== currentUserId),
  );

  const renderModeIcon = () => {
    if (activeMode === "categories") {
      return <Tags size={14} color={colors.primary} style={{ marginRight: 6 }} />;
    }
    if (activeMode === "natures") {
      return (
        <ShieldAlert
          size={14}
          color={colors.primary}
          style={{ marginRight: 6 }}
        />
      );
    }
    return <Landmark size={14} color={colors.primary} style={{ marginRight: 6 }} />;
  };

  const renderItemCard = (item: EditableTaxonomyItem, isPartnerItem: boolean) => {
    const isCategory = activeMode === "categories";
    const category = item as CategoryRecord;
    const isIncome = isCategory && category.type === "income";

    const content = (
      <View style={styles.itemRowInner}>
        <View style={styles.itemLeft}>
          {renderModeIcon()}
          <View style={{ flex: 1 }}>
            <AppText variant="body" weight="semibold" numberOfLines={1}>
              {item.name}
            </AppText>
            {isCategory ? (
              <AppText variant="label" color="textSecondary" style={{ marginTop: 2 }}>
                {formatCategoryMeta(category)}
              </AppText>
            ) : null}
          </View>
        </View>

        <View style={styles.itemBadges}>
          {isCategory ? (
            <AppBadge
              label={isIncome ? "Income" : "Expense"}
              variant={isIncome ? "success" : "neutral"}
            />
          ) : null}
          {isPartnerItem ? <AppBadge label="Partner" variant="primary" /> : null}
        </View>
      </View>
    );

    if (isPartnerItem) {
      return (
        <View
          key={item.id}
          style={[
            styles.itemCard,
            {
              backgroundColor: colors.surfaceMuted,
              borderColor: colors.border,
              borderRadius: radius.md,
            },
          ]}
        >
          {content}
        </View>
      );
    }

    return (
      <TouchableOpacity
        key={item.id}
        onPress={() => handleOpenModal(item)}
        activeOpacity={0.75}
        style={[
          styles.itemCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            borderRadius: radius.md,
          },
        ]}
      >
        {content}
      </TouchableOpacity>
    );
  };

  const modes: { id: CategoryTabMode; label: string }[] = [
    { id: "categories", label: "Categories" },
    { id: "natures", label: "Natures" },
    { id: "types", label: "Account Types" },
  ];

  const categoryFilters: { id: CategoryTypeFilter; label: string }[] = [
    { id: "all", label: "All" },
    { id: "expense", label: "Expense" },
    { id: "income", label: "Income" },
  ];

  return (
    <View style={styles.container}>
      {/* Sub-toggle Bar */}
      <View
        style={[
          styles.subToggleBar,
          {
            backgroundColor: colors.surfaceMuted,
            borderRadius: radius.md,
            marginBottom: spacing.md,
          },
        ]}
      >
        {modes.map((modeOption) => {
          const active = activeMode === modeOption.id;
          return (
            <TouchableOpacity
              key={modeOption.id}
              onPress={() => setActiveMode(modeOption.id)}
              style={[
                styles.subToggleButton,
                { borderRadius: radius.sm },
                active && { backgroundColor: colors.surface },
              ]}
            >
              <AppText
                variant="caption"
                weight="bold"
                color={active ? "primary" : "textSecondary"}
              >
                {modeOption.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {loadError ? (
        <TouchableOpacity activeOpacity={0.8} onPress={fetchAllData}>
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
        title={
          activeMode === "categories"
            ? "Categories"
            : activeMode === "natures"
              ? "Expense Natures"
              : "Account Types"
        }
        actionTitle={
          activeMode === "categories"
            ? "+ Category"
            : activeMode === "natures"
              ? "+ Nature"
              : "+ Type"
        }
        onActionPress={() => handleOpenModal(null)}
      />

      {activeMode === "categories" && (
        <View style={[styles.filterRow, { marginBottom: spacing.sm }]}>
          {categoryFilters.map((filterOption) => {
            const active = typeFilter === filterOption.id;
            return (
              <TouchableOpacity
                key={filterOption.id}
                onPress={() => setTypeFilter(filterOption.id)}
                style={[
                  styles.filterPill,
                  {
                    borderRadius: radius.full,
                    borderColor: active ? colors.primary : colors.border,
                    backgroundColor: active
                      ? colors.primary
                      : colors.surfaceMuted,
                  },
                ]}
              >
                <AppText
                  variant="caption"
                  weight="semibold"
                  color={active ? "white" : "textSecondary"}
                >
                  {filterOption.label}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      {myItems.length > 0 ? (
        <View style={styles.listStack}>
          {myItems.map((item) => renderItemCard(item, false))}
        </View>
      ) : (
        <EmptyState
          title={
            activeMode === "categories"
              ? "No categories yet"
              : activeMode === "natures"
                ? "No expense natures yet"
                : "No account types yet"
          }
          description={
            activeMode === "categories"
              ? "Create income and expense categories with fixed/variable and essential/discretionary defaults."
              : activeMode === "natures"
                ? "Create expense natures to classify your monthly cash flow."
                : "Create custom account types to organise your accounts."
          }
          buttonTitle={
            activeMode === "categories"
              ? "Add Category"
              : activeMode === "natures"
                ? "Add Expense Nature"
                : "Add Account Type"
          }
          onButtonPress={() => handleOpenModal(null)}
        />
      )}

      {/* Shared Partner Items Section (Read-Only per RLS) */}
      {partnerItems.length > 0 && (
        <View style={{ marginTop: spacing.lg }}>
          <View style={styles.partnerHeaderRow}>
            <Users size={16} color={colors.primary} />
            <AppText
              variant="cardTitle"
              weight="bold"
              style={{ marginLeft: 6 }}
            >
              Shared by Partner
            </AppText>
          </View>
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginBottom: spacing.sm }}
          >
            Visible for shared household tracking. Only your partner can edit or
            delete these.
          </AppText>
          <View style={styles.listStack}>
            {partnerItems.map((item) => renderItemCard(item, true))}
          </View>
        </View>
      )}

      <CategoryItemModal
        visible={isModalVisible}
        mode={activeMode}
        editingItem={editingItem}
        onClose={() => setIsModalVisible(false)}
        onSaved={fetchAllData}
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
  subToggleBar: {
    flexDirection: "row",
    padding: 4,
    alignItems: "center",
    gap: 4,
  },
  subToggleButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  filterRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 4,
  },
  filterPill: {
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderWidth: 1,
  },
  listStack: {
    gap: 8,
    marginTop: 6,
  },
  itemCard: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
  },
  itemRowInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  itemBadges: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  partnerHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 4,
  },
});
