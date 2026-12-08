import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "./AppText";

export interface ChipOption<T extends string> {
  value: T;
  label: string;
}

interface ChipOptionGroupProps<T extends string> {
  label: string;
  options: ChipOption<T>[];
  selectedValue: T;
  onSelect: (value: T) => void;
  capitalize?: boolean;
}

export function ChipOptionGroup<T extends string>({
  label,
  options,
  selectedValue,
  onSelect,
  capitalize = false,
}: ChipOptionGroupProps<T>) {
  const { colors, spacing, radius } = useAppTheme();
  if (options.length === 0) return null;

  return (
    <View style={{ marginTop: spacing.md }}>
      <AppText
        variant="label"
        weight="semibold"
        color="textSecondary"
        style={{ marginBottom: 6 }}
      >
        {label}
      </AppText>
      <View style={styles.chipWrap}>
        {options.map((option) => {
          const selected =
            selectedValue.toLowerCase() === option.value.toLowerCase();
          return (
            <TouchableOpacity
              key={option.value.toLowerCase()}
              style={[
                styles.chip,
                {
                  borderRadius: radius.md,
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected
                    ? colors.primary
                    : colors.surfaceMuted,
                },
              ]}
              onPress={() => onSelect(option.value)}
              activeOpacity={0.75}
            >
              <AppText
                variant="caption"
                weight="semibold"
                color={selected ? "white" : "textPrimary"}
                style={capitalize ? { textTransform: "capitalize" } : undefined}
              >
                {option.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
  },
});
