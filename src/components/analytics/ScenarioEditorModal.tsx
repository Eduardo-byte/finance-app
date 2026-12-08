import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { AlertCircle, X } from "lucide-react-native";
import { ForecastAssumptionMode } from "../../services/forecast/forecast";
import {
  CreateScenarioPayload,
  FinancialScenarioRecord,
  FinancialScenarioType,
  ScenarioOwnerScope,
  ScenarioParameters,
} from "../../services/scenarios/scenarios";
import {
  buildScenarioParametersFromForm,
  buildScenarioPresetTemplates,
  createInitialFormValuesForTemplate,
  getScenarioTemplateById,
  parseScenarioParametersToForm,
  ScenarioTemplateId,
  validateScenarioForm,
} from "../../utils/scenarioTemplates";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import { Input } from "../ui/Input";
import { AppButton } from "../ui/AppButton";
import { ScenarioTemplateFields } from "./ScenarioTemplateFields";

interface ScenarioEditorModalProps {
  visible: boolean;
  initialTemplateId: ScenarioTemplateId;
  editingScenario: FinancialScenarioRecord | null;
  defaultScope: ScenarioOwnerScope;
  defaultMode: ForecastAssumptionMode;
  isSaving: boolean;
  onClose: () => void;
  onPreviewOnly: (draft: {
    name: string;
    scenarioType: FinancialScenarioType;
    parameters: ScenarioParameters;
  }) => void;
  onSaveAndSimulate: (
    payload: CreateScenarioPayload,
    editingId?: string | null,
  ) => Promise<void>;
}

export const ScenarioEditorModal = ({
  visible,
  initialTemplateId,
  editingScenario,
  defaultScope,
  defaultMode,
  isSaving,
  onClose,
  onPreviewOnly,
  onSaveAndSimulate,
}: ScenarioEditorModalProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const scrollRef = useRef<ScrollView>(null);
  const templates = buildScenarioPresetTemplates();

  const [templateId, setTemplateId] =
    useState<ScenarioTemplateId>(initialTemplateId);
  const [name, setName] = useState<string>("");
  const [ownerScope, setOwnerScope] =
    useState<ScenarioOwnerScope>(defaultScope);
  const [assumptionsMode, setAssumptionsMode] =
    useState<ForecastAssumptionMode>(defaultMode);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    setFormError(null);

    if (editingScenario) {
      const resolved = getScenarioTemplateById(editingScenario.scenario_type);
      setTemplateId(resolved.id);
      setName(editingScenario.name);
      setOwnerScope(editingScenario.owner_scope);
      setAssumptionsMode(editingScenario.assumptions_mode);
      setFormValues(
        parseScenarioParametersToForm(
          editingScenario.scenario_type,
          editingScenario.parameters_json,
        ),
      );
    } else {
      const resolved = getScenarioTemplateById(initialTemplateId);
      setTemplateId(resolved.id);
      setName(resolved.defaultName);
      setOwnerScope(defaultScope);
      setAssumptionsMode(defaultMode);
      setFormValues(createInitialFormValuesForTemplate(resolved));
    }
  }, [visible, initialTemplateId, editingScenario, defaultScope, defaultMode]);

  const activeTemplate = getScenarioTemplateById(templateId);

  const handleSelectTemplate = (nextId: ScenarioTemplateId) => {
    const nextTemplate = getScenarioTemplateById(nextId);
    setTemplateId(nextId);
    if (!editingScenario) {
      setName(nextTemplate.defaultName);
    }
    setFormValues(createInitialFormValuesForTemplate(nextTemplate));
    setFormError(null);
  };

  const setFieldValue = (key: string, value: string) => {
    setFormValues((prev) => ({ ...prev, [key]: value }));
    if (formError) setFormError(null);
  };

  const validateAndBuild = (): ScenarioParameters | null => {
    const validationError = validateScenarioForm(
      name,
      activeTemplate,
      formValues,
    );
    if (validationError) {
      setFormError(validationError);
      scrollRef.current?.scrollTo({ y: 0, animated: true });
      return null;
    }
    return buildScenarioParametersFromForm(name, activeTemplate, formValues);
  };

  const handlePreview = () => {
    const parameters = validateAndBuild();
    if (!parameters) return;
    onPreviewOnly({
      name: name.trim(),
      scenarioType: activeTemplate.id,
      parameters,
    });
    onClose();
  };

  const handleSave = async () => {
    const parameters = validateAndBuild();
    if (!parameters) return;
    await onSaveAndSimulate(
      {
        name: name.trim(),
        scenario_type: activeTemplate.id,
        owner_scope: ownerScope,
        assumptions_mode: assumptionsMode,
        parameters,
      },
      editingScenario?.id || null,
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: colors.surface,
              borderTopLeftRadius: radius.xl,
              borderTopRightRadius: radius.xl,
            },
          ]}
        >
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={{ flex: 1 }}>
              <AppText variant="sectionTitle" weight="bold">
                {editingScenario ? "Edit What-If Scenario" : "New What-If Scenario"}
              </AppText>
              <AppText variant="label" color="textSecondary" style={{ marginTop: 2 }}>
                Completely isolated — never touches real balances or budgets.
              </AppText>
            </View>
            <TouchableOpacity
              onPress={onClose}
              style={styles.closeBtn}
              accessibilityLabel="Close scenario editor"
            >
              <X size={22} color={colors.textPrimary} />
            </TouchableOpacity>
          </View>

          <ScrollView
            ref={scrollRef}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              padding: spacing.md,
              paddingBottom: spacing.xl,
              gap: spacing.sm + 2,
            }}
            showsVerticalScrollIndicator={false}
          >
            {formError ? (
              <View
                style={[
                  styles.errorBanner,
                  {
                    backgroundColor: `${colors.danger}14`,
                    borderColor: `${colors.danger}55`,
                    borderRadius: radius.md,
                  },
                ]}
              >
                <AlertCircle size={18} color={colors.danger} />
                <AppText
                  variant="caption"
                  weight="semibold"
                  color="danger"
                  style={{ flex: 1, marginLeft: 8 }}
                >
                  {formError}
                </AppText>
              </View>
            ) : null}

            <View>
              <AppText
                variant="label"
                weight="semibold"
                color="textSecondary"
                style={{ marginBottom: 6 }}
              >
                Preset Template
              </AppText>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 6 }}
              >
                {templates.map((tpl) => {
                  const selected = tpl.id === templateId;
                  return (
                    <TouchableOpacity
                      key={tpl.id}
                      onPress={() => handleSelectTemplate(tpl.id)}
                      style={[
                        styles.templateChip,
                        {
                          borderRadius: radius.sm,
                          borderColor: selected ? colors.primary : colors.border,
                          backgroundColor: selected
                            ? colors.primary
                            : colors.surfaceMuted,
                        },
                      ]}
                      activeOpacity={0.8}
                    >
                      <AppText
                        variant="label"
                        weight="bold"
                        color={selected ? "white" : "textPrimary"}
                      >
                        {tpl.shortLabel}
                      </AppText>
                    </TouchableOpacity>
                  );
                })}
              </ScrollView>
              <AppText variant="label" color="textSecondary" style={{ marginTop: 6 }}>
                {activeTemplate.description}
              </AppText>
            </View>

            <Input
              label="Scenario Name"
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (formError) setFormError(null);
              }}
              placeholder="e.g. New Sofa Purchase"
            />

            <View>
              <AppText
                variant="label"
                weight="semibold"
                color="textSecondary"
                style={{ marginBottom: 6 }}
              >
                Scope
              </AppText>
              <View style={styles.pillRow}>
                {(["personal", "household"] as ScenarioOwnerScope[]).map(
                  (scopeOption) => {
                    const selected = ownerScope === scopeOption;
                    return (
                      <TouchableOpacity
                        key={scopeOption}
                        onPress={() => setOwnerScope(scopeOption)}
                        style={[
                          styles.optionPill,
                          {
                            borderRadius: radius.sm,
                            borderColor: selected ? colors.primary : colors.border,
                            backgroundColor: selected
                              ? colors.primary
                              : colors.surfaceMuted,
                          },
                        ]}
                        activeOpacity={0.8}
                      >
                        <AppText
                          variant="caption"
                          weight="bold"
                          color={selected ? "white" : "textSecondary"}
                        >
                          {scopeOption === "personal" ? "Personal" : "Household"}
                        </AppText>
                      </TouchableOpacity>
                    );
                  },
                )}
              </View>
            </View>

            <View>
              <AppText
                variant="label"
                weight="semibold"
                color="textSecondary"
                style={{ marginBottom: 6 }}
              >
                Default Forecast Mode
              </AppText>
              <View style={styles.pillRow}>
                {(
                  [
                    "optimistic",
                    "expected",
                    "conservative",
                  ] as ForecastAssumptionMode[]
                ).map((modeOption) => {
                  const selected = assumptionsMode === modeOption;
                  return (
                    <TouchableOpacity
                      key={modeOption}
                      onPress={() => setAssumptionsMode(modeOption)}
                      style={[
                        styles.optionPill,
                        {
                          borderRadius: radius.sm,
                          borderColor: selected ? colors.primary : colors.border,
                          backgroundColor: selected
                            ? colors.primary
                            : colors.surfaceMuted,
                        },
                      ]}
                      activeOpacity={0.8}
                    >
                      <AppText
                        variant="label"
                        weight="bold"
                        color={selected ? "white" : "textSecondary"}
                      >
                        {modeOption.charAt(0).toUpperCase() + modeOption.slice(1)}
                      </AppText>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <ScenarioTemplateFields
              fields={activeTemplate.fields}
              formValues={formValues}
              onChangeField={setFieldValue}
            />

            <View style={{ gap: 8, marginTop: 4 }}>
              <AppButton
                title={editingScenario ? "Update & Compare" : "Save & Compare"}
                variant="primary"
                isLoading={isSaving}
                onPress={handleSave}
              />
              {!editingScenario ? (
                <AppButton
                  title="Quick Preview Without Saving"
                  variant="outline"
                  disabled={isSaving}
                  onPress={handlePreview}
                />
              ) : null}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.55)",
    justifyContent: "flex-end",
  },
  sheet: {
    maxHeight: "90%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  closeBtn: {
    minWidth: 44,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
  },
  templateChip: {
    minHeight: 38,
    paddingHorizontal: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  pillRow: {
    flexDirection: "row",
    gap: 8,
  },
  optionPill: {
    flex: 1,
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
});
