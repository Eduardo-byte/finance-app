import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  SlidersHorizontal,
} from "lucide-react-native";
import {
  ForecastAssumptionMode,
  ForecastHorizonMonths,
  ForecastViewMode,
} from "../../services/forecast/forecast";
import {
  CreateScenarioPayload,
  FinancialScenarioRecord,
  FinancialScenarioType,
  ScenarioParameters,
  ScenarioSimulationResult,
} from "../../services/scenarios/scenarios";
import {
  buildScenarioPresetTemplates,
  ScenarioTemplateId,
} from "../../utils/scenarioTemplates";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { ScenarioEditorModal } from "./ScenarioEditorModal";
import { ScenarioComparisonCard } from "./ScenarioComparisonCard";
import { ScenarioConvertDialog } from "./ScenarioConvertDialog";
import { SavedScenariosCard } from "./SavedScenariosCard";

interface WhatIfSimulatorViewProps {
  view: ForecastViewMode;
  mode: ForecastAssumptionMode;
  horizonMonths: ForecastHorizonMonths;
  scenarios: FinancialScenarioRecord[];
  selectedScenario: FinancialScenarioRecord | null;
  selectedScenarioId: string | null;
  simulation: ScenarioSimulationResult | null;
  isLoadingList: boolean;
  isSimulating: boolean;
  isSaving: boolean;
  isConverting: boolean;
  errorMessage: string | null;
  statusMessage: string | null;
  onSelectView: (view: ForecastViewMode) => void;
  onSelectMode: (mode: ForecastAssumptionMode) => void;
  onSelectHorizon: (months: ForecastHorizonMonths) => void;
  onSimulateSaved: (scenario: FinancialScenarioRecord) => void;
  onSimulateDraft: (draft: {
    name: string;
    scenarioType: FinancialScenarioType;
    parameters: ScenarioParameters;
  }) => void;
  onSaveAndSimulate: (
    payload: CreateScenarioPayload,
    editingId?: string | null,
  ) => Promise<FinancialScenarioRecord | null>;
  onDeleteScenario: (scenarioId: string) => Promise<boolean>;
  onConvertScenario: (scenarioId: string) => Promise<unknown>;
  onRetry: () => void;
}

const HORIZON_OPTIONS: ForecastHorizonMonths[] = [3, 6, 12, 24];
const MODE_OPTIONS: ForecastAssumptionMode[] = [
  "optimistic",
  "expected",
  "conservative",
];

export const WhatIfSimulatorView = ({
  view,
  mode,
  horizonMonths,
  scenarios,
  selectedScenario,
  selectedScenarioId,
  simulation,
  isLoadingList,
  isSimulating,
  isSaving,
  isConverting,
  errorMessage,
  statusMessage,
  onSelectView,
  onSelectMode,
  onSelectHorizon,
  onSimulateSaved,
  onSimulateDraft,
  onSaveAndSimulate,
  onDeleteScenario,
  onConvertScenario,
  onRetry,
}: WhatIfSimulatorViewProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const templates = buildScenarioPresetTemplates();

  const [isEditorVisible, setIsEditorVisible] = useState<boolean>(false);
  const [editorTemplateId, setEditorTemplateId] =
    useState<ScenarioTemplateId>("purchase");
  const [editingScenario, setEditingScenario] =
    useState<FinancialScenarioRecord | null>(null);
  const [convertDialogScenario, setConvertDialogScenario] =
    useState<FinancialScenarioRecord | null>(null);

  const openPresetEditor = (templateId: ScenarioTemplateId) => {
    setEditingScenario(null);
    setEditorTemplateId(templateId);
    setIsEditorVisible(true);
  };

  const openEditScenario = (scenario: FinancialScenarioRecord) => {
    setEditingScenario(scenario);
    setEditorTemplateId(
      scenario.scenario_type === "composite"
        ? "purchase"
        : scenario.scenario_type,
    );
    setIsEditorVisible(true);
  };

  const handleSave = async (
    payload: CreateScenarioPayload,
    editingId?: string | null,
  ) => {
    const saved = await onSaveAndSimulate(payload, editingId);
    if (saved) {
      setIsEditorVisible(false);
    }
  };

  const confirmDelete = (scenario: FinancialScenarioRecord) => {
    Alert.alert(
      "Delete What-If Scenario",
      `Remove "${scenario.name}"? This only deletes the saved What-If draft.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => {
            void onDeleteScenario(scenario.id);
          },
        },
      ],
    );
  };

  const handleConfirmConvert = async (scenarioId: string) => {
    const converted = await onConvertScenario(scenarioId);
    if (converted) {
      setConvertDialogScenario(null);
    }
  };

  return (
    <View style={{ paddingHorizontal: spacing.md, paddingBottom: 48, gap: spacing.sm }}>
      {/* Personal vs Household Switcher */}
      <View
        style={[
          styles.segmentedBar,
          { backgroundColor: colors.surfaceMuted, borderRadius: radius.md },
        ]}
      >
        {(["personal", "household"] as ForecastViewMode[]).map((option) => {
          const isSelected = view === option;
          return (
            <TouchableOpacity
              key={option}
              onPress={() => onSelectView(option)}
              style={[
                styles.segmentButton,
                isSelected && {
                  backgroundColor: colors.surface,
                  borderRadius: radius.sm,
                },
              ]}
              activeOpacity={0.8}
            >
              <AppText
                variant="caption"
                weight="bold"
                color={isSelected ? "primary" : "textSecondary"}
              >
                {option === "personal" ? "Personal" : "Household"}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Horizon & Mode Controls */}
      <View style={styles.pillRow}>
        {HORIZON_OPTIONS.map((months) => {
          const selected = horizonMonths === months;
          return (
            <TouchableOpacity
              key={months}
              onPress={() => onSelectHorizon(months)}
              style={[
                styles.compactPill,
                { borderRadius: radius.sm },
                selected
                  ? { backgroundColor: colors.primary, borderColor: colors.primary }
                  : { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
              ]}
              activeOpacity={0.8}
            >
              <AppText
                variant="label"
                weight="bold"
                color={selected ? "white" : "textSecondary"}
              >
                {months}M
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      <View
        style={[
          styles.segmentedBar,
          { backgroundColor: colors.surfaceMuted, borderRadius: radius.md },
        ]}
      >
        {MODE_OPTIONS.map((option) => {
          const selected = mode === option;
          return (
            <TouchableOpacity
              key={option}
              onPress={() => onSelectMode(option)}
              style={[
                styles.segmentButton,
                selected && {
                  backgroundColor: colors.surface,
                  borderRadius: radius.sm,
                },
              ]}
              activeOpacity={0.8}
            >
              <AppText
                variant="label"
                weight="bold"
                color={selected ? "primary" : "textSecondary"}
              >
                {option.charAt(0).toUpperCase() + option.slice(1)}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      {errorMessage ? (
        <AppCard
          variant="elevated"
          style={[
            styles.card,
            { borderColor: `${colors.danger}55`, borderWidth: 1 },
          ]}
        >
          <View style={styles.rowCenter}>
            <AlertCircle size={18} color={colors.danger} />
            <AppText
              variant="caption"
              color="textPrimary"
              style={{ flex: 1, marginLeft: 8 }}
            >
              {errorMessage}
            </AppText>
          </View>
          <AppButton
            title="Retry"
            variant="outline"
            onPress={onRetry}
            style={{ marginTop: spacing.sm }}
          />
        </AppCard>
      ) : null}

      {statusMessage ? (
        <View
          style={[
            styles.statusStrip,
            {
              backgroundColor: `${colors.success}14`,
              borderColor: `${colors.success}40`,
              borderRadius: radius.md,
            },
          ]}
        >
          <CheckCircle2 size={16} color={colors.success} />
          <AppText
            variant="caption"
            color="textPrimary"
            style={{ flex: 1, marginLeft: 8 }}
          >
            {statusMessage}
          </AppText>
        </View>
      ) : null}

      {/* All 13 Preset Templates Grid */}
      <AppCard variant="elevated" style={styles.card}>
        <View style={styles.cardHeaderRow}>
          <View style={styles.rowCenter}>
            <SlidersHorizontal size={17} color={colors.primary} />
            <AppText variant="cardTitle" weight="bold" style={{ marginLeft: 6 }}>
              13 Preset Templates
            </AppText>
          </View>
          <TouchableOpacity
            onPress={() => openPresetEditor("purchase")}
            style={[
              styles.newButton,
              {
                backgroundColor: `${colors.primary}15`,
                borderRadius: radius.full,
              },
            ]}
            activeOpacity={0.8}
          >
            <Plus size={14} color={colors.primary} />
            <AppText
              variant="label"
              weight="bold"
              color="primary"
              style={{ marginLeft: 4 }}
            >
              New
            </AppText>
          </TouchableOpacity>
        </View>
        <AppText variant="label" color="textSecondary" style={{ marginBottom: 10 }}>
          Tap any template to simulate its impact against your real baseline.
        </AppText>
        <View style={styles.presetWrap}>
          {templates.map((tpl) => (
            <TouchableOpacity
              key={tpl.id}
              onPress={() => openPresetEditor(tpl.id)}
              style={[
                styles.presetChip,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderColor: colors.border,
                  borderRadius: radius.sm,
                },
              ]}
              activeOpacity={0.75}
            >
              <AppText variant="label" weight="semibold" color="textPrimary">
                {tpl.shortLabel}
              </AppText>
            </TouchableOpacity>
          ))}
        </View>
      </AppCard>

      <SavedScenariosCard
        scenarios={scenarios}
        selectedScenarioId={selectedScenarioId}
        isLoadingList={isLoadingList}
        onCompare={onSimulateSaved}
        onEdit={openEditScenario}
        onDelete={confirmDelete}
      />

      {isSimulating ? (
        <View style={styles.simulatingBox}>
          <ActivityIndicator size="large" color={colors.primary} />
          <AppText variant="caption" color="textSecondary" style={{ marginTop: 8 }}>
            Simulating isolated {horizonMonths}-month comparison...
          </AppText>
        </View>
      ) : simulation ? (
        <ScenarioComparisonCard
          simulation={simulation}
          savedScenario={selectedScenario}
          onRequestConvert={(target) => setConvertDialogScenario(target)}
        />
      ) : null}

      <ScenarioEditorModal
        visible={isEditorVisible}
        initialTemplateId={editorTemplateId}
        editingScenario={editingScenario}
        defaultScope={view}
        defaultMode={mode}
        isSaving={isSaving}
        onClose={() => setIsEditorVisible(false)}
        onPreviewOnly={onSimulateDraft}
        onSaveAndSimulate={handleSave}
      />

      <ScenarioConvertDialog
        visible={Boolean(convertDialogScenario)}
        scenario={convertDialogScenario}
        actions={simulation?.convertibleActionsPreview || []}
        isConverting={isConverting}
        onCancel={() => setConvertDialogScenario(null)}
        onConfirm={handleConfirmConvert}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  segmentedBar: {
    flexDirection: "row",
    padding: 4,
  },
  segmentButton: {
    flex: 1,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  pillRow: {
    flexDirection: "row",
    gap: 8,
  },
  compactPill: {
    flex: 1,
    minHeight: 38,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  card: {
    marginVertical: 0,
  },
  cardHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  rowCenter: {
    flexDirection: "row",
    alignItems: "center",
  },
  newButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  presetWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  presetChip: {
    minHeight: 38,
    paddingHorizontal: 11,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  statusStrip: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderWidth: 1,
  },
  simulatingBox: {
    paddingVertical: 32,
    alignItems: "center",
    justifyContent: "center",
  },
});
