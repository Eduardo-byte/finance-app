import React from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Switch,
  ScrollView,
} from "react-native";
import { Trash2 } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { TemporaryBudgetItemKind } from "../../services/budgets/temporaryBudgets";
import { CategoryRecord } from "../../services/categories/categories";
import { AppText } from "../ui/AppText";
import { Input } from "../ui/Input";

export interface DraftHolidayItem {
  localId: string;
  label: string;
  plannedAmount: string;
  plannedDate: string;
  itemKind: TemporaryBudgetItemKind;
  replacesStandardCategory: boolean;
  categoryId: string | null;
}

interface HolidayPlanItemRowProps {
  item: DraftHolidayItem;
  index: number;
  categories: CategoryRecord[];
  onChange: (updated: DraftHolidayItem) => void;
  onRemove: () => void;
}

const ITEM_KIND_OPTIONS: { value: TemporaryBudgetItemKind; label: string }[] = [
  { value: "holiday_expense", label: "Holiday Spend" },
  { value: "override_expense", label: "Temp Override" },
  { value: "travel_fixed_bill", label: "Bill While Away" },
];

export const HolidayPlanItemRow = ({
  item,
  index,
  categories,
  onChange,
  onRemove,
}: HolidayPlanItemRowProps) => {
  const { colors, spacing, radius } = useAppTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surfaceMuted,
          borderColor: colors.border,
          borderRadius: radius.md,
          padding: spacing.sm,
        },
      ]}
    >
      <View style={styles.rowHeader}>
        <AppText variant="label" weight="bold" color="textSecondary">
          Item {index + 1}
        </AppText>
        <TouchableOpacity
          onPress={onRemove}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel={`Remove item ${index + 1}`}
        >
          <Trash2 size={16} color={colors.danger} />
        </TouchableOpacity>
      </View>

      <Input
        label="Item Label"
        placeholder="e.g. Airport Parking or Holiday Groceries"
        value={item.label}
        onChangeText={(text) => onChange({ ...item, label: text })}
        containerStyle={{ marginVertical: 4 }}
      />

      <View style={styles.twoCol}>
        <Input
          label="Planned (£)"
          placeholder="0.00"
          keyboardType="decimal-pad"
          value={item.plannedAmount}
          onChangeText={(text) => onChange({ ...item, plannedAmount: text })}
          containerStyle={{ flex: 1, marginVertical: 4 }}
        />
        <Input
          label="Date (YYYY-MM-DD)"
          placeholder="Optional"
          value={item.plannedDate}
          onChangeText={(text) => onChange({ ...item, plannedDate: text })}
          containerStyle={{ flex: 1, marginVertical: 4 }}
        />
      </View>

      <View style={[styles.kindRow, { marginTop: 6 }]}>
        {ITEM_KIND_OPTIONS.map((option) => {
          const selected = item.itemKind === option.value;
          return (
            <TouchableOpacity
              key={option.value}
              style={[
                styles.kindPill,
                {
                  borderRadius: radius.sm,
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected ? colors.primary : colors.surface,
                },
              ]}
              onPress={() =>
                onChange({
                  ...item,
                  itemKind: option.value,
                  replacesStandardCategory:
                    option.value === "override_expense"
                      ? item.replacesStandardCategory
                      : false,
                })
              }
            >
              <AppText
                variant="label"
                weight="semibold"
                color={selected ? "white" : "textSecondary"}
              >
                {option.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {item.itemKind === "override_expense" && (
        <View style={{ marginTop: 8 }}>
          <View style={styles.replaceRow}>
            <AppText variant="caption" color="textSecondary" style={{ flex: 1 }}>
              Replaces standard monthly category budget
            </AppText>
            <Switch
              value={item.replacesStandardCategory}
              onValueChange={(next) =>
                onChange({
                  ...item,
                  replacesStandardCategory: next,
                  categoryId: next ? item.categoryId : null,
                })
              }
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#ffffff"
            />
          </View>

          {item.replacesStandardCategory && categories.length > 0 && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoryRow}
            >
              {categories.map((category) => {
                const selected = item.categoryId === category.id;
                return (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categoryChip,
                      {
                        borderRadius: radius.full,
                        borderColor: selected ? colors.primary : colors.border,
                        backgroundColor: selected
                          ? colors.primary
                          : colors.surface,
                      },
                    ]}
                    onPress={() => onChange({ ...item, categoryId: category.id })}
                  >
                    <AppText
                      variant="label"
                      weight="semibold"
                      color={selected ? "white" : "textPrimary"}
                    >
                      {category.name}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    marginBottom: 10,
  },
  rowHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 4,
  },
  twoCol: {
    flexDirection: "row",
    gap: 8,
  },
  kindRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  kindPill: {
    paddingVertical: 6,
    paddingHorizontal: 9,
    borderWidth: 1,
  },
  replaceRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  categoryRow: {
    gap: 6,
    paddingVertical: 6,
  },
  categoryChip: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderWidth: 1,
  },
});
