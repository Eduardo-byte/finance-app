import React from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
} from "react-native";
import { Search, X } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import {
  LEDGER_FILTER_OPTIONS,
  LedgerFilterOption,
} from "../../utils/transactionFormatting";

interface TransactionFilterBarProps {
  searchQuery: string;
  activeFilter: LedgerFilterOption;
  onChangeSearch: (query: string) => void;
  onSelectFilter: (filter: LedgerFilterOption) => void;
}

export const TransactionFilterBar = ({
  searchQuery,
  activeFilter,
  onChangeSearch,
  onSelectFilter,
}: TransactionFilterBarProps) => {
  const { colors, spacing, radius } = useAppTheme();

  return (
    <View style={[styles.container, { paddingHorizontal: spacing.md, paddingVertical: spacing.sm }]}>
      <View
        style={[
          styles.searchBar,
          { backgroundColor: colors.surfaceMuted, borderRadius: radius.md },
        ]}
      >
        <Search
          size={18}
          color={colors.textSecondary}
          style={{ marginRight: spacing.sm }}
        />
        <TextInput
          placeholder="Search notes, categories, or accounts..."
          placeholderTextColor={colors.textSecondary}
          value={searchQuery}
          onChangeText={onChangeSearch}
          style={[styles.searchInput, { color: colors.textPrimary }]}
          returnKeyType="search"
        />
        {searchQuery.length > 0 ? (
          <TouchableOpacity
            onPress={() => onChangeSearch("")}
            style={styles.clearButton}
            accessibilityLabel="Clear search"
          >
            <X size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsScroll}
      >
        {LEDGER_FILTER_OPTIONS.map((filterOption) => {
          const isSelected = activeFilter === filterOption;
          return (
            <TouchableOpacity
              key={filterOption}
              style={[
                styles.chip,
                {
                  backgroundColor: isSelected ? colors.primary : colors.surface,
                  borderColor: isSelected ? colors.primary : colors.border,
                },
              ]}
              onPress={() => onSelectFilter(filterOption)}
              activeOpacity={0.75}
            >
              <AppText
                variant="caption"
                weight="semibold"
                color={isSelected ? "white" : "textSecondary"}
              >
                {filterOption}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 10,
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    height: 44,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    paddingVertical: 8,
  },
  clearButton: {
    padding: 6,
  },
  chipsScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  chip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderRadius: 16,
    borderWidth: 1,
    minHeight: 34,
    justifyContent: "center",
  },
});
