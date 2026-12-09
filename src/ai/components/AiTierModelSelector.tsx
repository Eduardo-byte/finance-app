import React, { useEffect, useMemo, useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Check, ChevronDown, ChevronUp, RotateCcw } from "lucide-react-native";
import { AppText } from "../../components/ui/AppText";
import { Input } from "../../components/ui/Input";
import { useAppTheme } from "../../theme";
import {
  AI_TIER_MODEL_PRESETS,
  AiProviderTier,
  AiTierPresetChoice,
} from "../types/ai";

interface AiTierModelSelectorProps {
  tier: AiProviderTier;
  selectedModel?: string;
  defaultModelLabel: string;
  discoveredModels?: string[];
  extraPresetChoices?: AiTierPresetChoice[];
  disabled?: boolean;
  onSelectModel: (modelName: string | null) => Promise<void>;
}

const MAX_CUSTOM_MODEL_LENGTH = 120;

export const AiTierModelSelector = ({
  tier,
  selectedModel,
  defaultModelLabel,
  discoveredModels = [],
  extraPresetChoices = [],
  disabled = false,
  onSelectModel,
}: AiTierModelSelectorProps) => {
  const { colors, radius } = useAppTheme();
  const [expanded, setExpanded] = useState(false);
  const [customDraft, setCustomDraft] = useState(selectedModel ?? "");
  const [validationError, setValidationError] = useState<string | null>(null);

  useEffect(() => {
    setCustomDraft(selectedModel ?? "");
  }, [selectedModel]);

  const presetChoices = useMemo<AiTierPresetChoice[]>(() => {
    const base = [...extraPresetChoices, ...AI_TIER_MODEL_PRESETS[tier]];
    const seen = new Set(base.map((entry) => entry.model.toLowerCase()));

    for (const rawModel of discoveredModels) {
      const cleaned = rawModel.trim();
      if (!cleaned || seen.has(cleaned.toLowerCase())) continue;
      seen.add(cleaned.toLowerCase());
      base.unshift({
        model: cleaned,
        label: cleaned,
        note: tier === "on_device" ? "Installed on phone" : "Installed on Mac",
      });
    }

    return base;
  }, [discoveredModels, extraPresetChoices, tier]);

  const matchedChoice = selectedModel
    ? presetChoices.find(
        (choice) => choice.model.toLowerCase() === selectedModel.toLowerCase(),
      )
    : undefined;

  const activeSummary = matchedChoice
    ? matchedChoice.label
    : selectedModel?.trim()
      ? selectedModel.trim()
      : `Default (${defaultModelLabel})`;

  const handleSaveCustom = async () => {
    const trimmed = customDraft.trim();
    if (!trimmed) {
      setValidationError(
        "Type a model name first, or tap Use Default to clear your choice.",
      );
      return;
    }
    if (trimmed.length > MAX_CUSTOM_MODEL_LENGTH) {
      setValidationError(
        `Model name must be ${MAX_CUSTOM_MODEL_LENGTH} characters or fewer.`,
      );
      return;
    }
    setValidationError(null);
    await onSelectModel(trimmed);
  };

  return (
    <View style={[styles.container, { borderTopColor: colors.border }]}>
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={() => setExpanded((prev) => !prev)}
        style={styles.headerRow}
        accessibilityRole="button"
        accessibilityLabel={`Choose model for ${tier}`}
      >
        <View style={styles.summaryCol}>
          <AppText variant="caption" color="textSecondary">
            Preferred model
          </AppText>
          <AppText variant="caption" weight="semibold" numberOfLines={1}>
            {activeSummary}
          </AppText>
        </View>
        {expanded ? (
          <ChevronUp size={16} color={colors.textSecondary} />
        ) : (
          <ChevronDown size={16} color={colors.textSecondary} />
        )}
      </TouchableOpacity>

      {expanded ? (
        <View style={styles.expandedBody}>
          <View style={styles.chipWrap}>
            <TouchableOpacity
              disabled={disabled}
              onPress={() => {
                setValidationError(null);
                void onSelectModel(null);
              }}
              style={[
                styles.chip,
                {
                  backgroundColor: !selectedModel
                    ? colors.primary
                    : colors.surfaceMuted,
                  borderColor: !selectedModel ? colors.primary : colors.border,
                  borderRadius: radius.md,
                },
              ]}
            >
              <RotateCcw
                size={12}
                color={!selectedModel ? "#ffffff" : colors.textSecondary}
              />
              <AppText
                variant="caption"
                weight="semibold"
                style={{
                  color: !selectedModel ? "#ffffff" : colors.textPrimary,
                  marginLeft: 4,
                }}
              >
                Use Default
              </AppText>
            </TouchableOpacity>

            {presetChoices.map((choice) => {
              const isSelected =
                selectedModel?.toLowerCase() === choice.model.toLowerCase();
              return (
                <TouchableOpacity
                  key={choice.model}
                  disabled={disabled}
                  onPress={() => {
                    setValidationError(null);
                    void onSelectModel(choice.model);
                  }}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isSelected
                        ? colors.primary
                        : colors.surfaceMuted,
                      borderColor: isSelected ? colors.primary : colors.border,
                      borderRadius: radius.md,
                    },
                  ]}
                >
                  {isSelected ? <Check size={12} color="#ffffff" /> : null}
                  <AppText
                    variant="caption"
                    weight="semibold"
                    style={{
                      color: isSelected ? "#ffffff" : colors.textPrimary,
                      marginLeft: isSelected ? 4 : 0,
                    }}
                  >
                    {choice.label}
                  </AppText>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={styles.customBlock}>
            <AppText
              variant="caption"
              color="textSecondary"
              weight="medium"
              style={{ marginBottom: 4 }}
            >
              Custom model name (optional)
            </AppText>
            <View style={styles.customRow}>
              <Input
                placeholder={`e.g. ${defaultModelLabel}`}
                value={customDraft}
                onChangeText={(text) => {
                  setCustomDraft(text);
                  if (validationError) setValidationError(null);
                }}
                autoCapitalize="none"
                autoCorrect={false}
                containerStyle={styles.customInput}
              />
              <TouchableOpacity
                disabled={disabled}
                onPress={() => void handleSaveCustom()}
                style={[
                  styles.saveBtn,
                  {
                    backgroundColor: colors.primary,
                    borderRadius: radius.md,
                    opacity: disabled ? 0.5 : 1,
                  },
                ]}
              >
                <AppText
                  variant="caption"
                  weight="bold"
                  style={{ color: "#ffffff" }}
                >
                  Save
                </AppText>
              </TouchableOpacity>
            </View>
            {validationError ? (
              <AppText
                variant="caption"
                color="danger"
                style={{ marginTop: 4, lineHeight: 16 }}
              >
                {validationError}
              </AppText>
            ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    marginTop: 8,
    paddingTop: 8,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 36,
  },
  summaryCol: {
    flex: 1,
    paddingRight: 8,
  },
  expandedBody: {
    marginTop: 8,
    gap: 10,
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 7,
    minHeight: 34,
  },
  customBlock: {
    marginTop: 2,
  },
  customRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  customInput: {
    flex: 1,
    marginBottom: 0,
  },
  saveBtn: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    minHeight: 46,
    justifyContent: "center",
    alignItems: "center",
  },
});
