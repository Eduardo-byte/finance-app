import React from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Edit3, Play, Trash2 } from "lucide-react-native";
import { FinancialScenarioRecord } from "../../services/scenarios/scenarios";
import { getScenarioTypeLabel } from "../../utils/scenarioTemplates";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";

interface SavedScenariosCardProps {
  scenarios: FinancialScenarioRecord[];
  selectedScenarioId: string | null;
  isLoadingList: boolean;
  onCompare: (scenario: FinancialScenarioRecord) => void;
  onEdit: (scenario: FinancialScenarioRecord) => void;
  onDelete: (scenario: FinancialScenarioRecord) => void;
}

export const SavedScenariosCard = ({
  scenarios,
  selectedScenarioId,
  isLoadingList,
  onCompare,
  onEdit,
  onDelete,
}: SavedScenariosCardProps) => {
  const { colors, radius } = useAppTheme();

  return (
    <AppCard variant="elevated" style={styles.card}>
      <AppText variant="cardTitle" weight="bold">
        Saved Scenarios ({scenarios.length})
      </AppText>
      <AppText
        variant="label"
        color="textSecondary"
        style={{ marginTop: 2, marginBottom: 10 }}
      >
        Tap Compare to inspect any saved What-If against your baseline.
      </AppText>

      {isLoadingList ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator size="small" color={colors.primary} />
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginLeft: 8 }}
          >
            Loading saved scenarios...
          </AppText>
        </View>
      ) : scenarios.length === 0 ? (
        <AppText variant="caption" color="textSecondary">
          No saved scenarios yet. Tap any preset above to build your first
          What-If test.
        </AppText>
      ) : (
        <View style={{ gap: 8 }}>
          {scenarios.map((scenario) => {
            const isActive = selectedScenarioId === scenario.id;
            return (
              <View
                key={scenario.id}
                style={[
                  styles.scenarioCard,
                  {
                    backgroundColor: isActive
                      ? `${colors.primary}0D`
                      : colors.surfaceMuted,
                    borderColor: isActive ? colors.primary : colors.border,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <View style={styles.scenarioTopRow}>
                  <View style={{ flex: 1, paddingRight: 8 }}>
                    <AppText variant="caption" weight="bold" color="textPrimary">
                      {scenario.name}
                    </AppText>
                    <AppText
                      variant="label"
                      color="textSecondary"
                      style={{ marginTop: 2 }}
                    >
                      {getScenarioTypeLabel(scenario.scenario_type)} ·{" "}
                      {scenario.owner_scope === "household"
                        ? "Household"
                        : "Personal"}
                      {scenario.converted_at ? " · Converted" : ""}
                    </AppText>
                  </View>

                  <View style={styles.scenarioActions}>
                    <TouchableOpacity
                      onPress={() => onCompare(scenario)}
                      style={[
                        styles.compareBtn,
                        {
                          backgroundColor: colors.primary,
                          borderRadius: radius.sm,
                        },
                      ]}
                      activeOpacity={0.8}
                    >
                      <Play size={13} color="#FFFFFF" />
                      <AppText
                        variant="label"
                        weight="bold"
                        color="white"
                        style={{ marginLeft: 4 }}
                      >
                        Compare
                      </AppText>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => onEdit(scenario)}
                      style={styles.iconBtn}
                      accessibilityLabel={`Edit ${scenario.name}`}
                    >
                      <Edit3 size={16} color={colors.textSecondary} />
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => onDelete(scenario)}
                      style={styles.iconBtn}
                      accessibilityLabel={`Delete ${scenario.name}`}
                    >
                      <Trash2 size={16} color={colors.danger} />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            );
          })}
        </View>
      )}
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 0,
  },
  loadingRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
  },
  scenarioCard: {
    padding: 10,
    borderWidth: 1,
  },
  scenarioTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  scenarioActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  compareBtn: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 36,
    paddingHorizontal: 10,
  },
  iconBtn: {
    minWidth: 36,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
  },
});
