import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import { Check, Cpu } from "lucide-react-native";
import { AppBadge } from "../../components/ui/AppBadge";
import { AppText } from "../../components/ui/AppText";
import { useAppTheme } from "../../theme";
import type { AiCoreModelInfo } from "../services/localAiModule";

interface BuiltInAiCoreModelsSectionProps {
  models: AiCoreModelInfo[];
  selectedOnDeviceModel?: string;
  isSaving?: boolean;
  onSelectModel: (modelId: string) => Promise<void>;
}

export const BuiltInAiCoreModelsSection = ({
  models,
  selectedOnDeviceModel,
  isSaving = false,
  onSelectModel,
}: BuiltInAiCoreModelsSectionProps) => {
  const { colors, radius } = useAppTheme();

  if (models.length === 0) {
    return null;
  }

  return (
    <View style={styles.section}>
      <View style={styles.headerRow}>
        <Cpu size={15} color={colors.primary} />
        <AppText variant="caption" weight="bold" style={{ marginLeft: 6 }}>
          Built-in Pixel TPU Models (0 GB Download)
        </AppText>
      </View>

      <AppText
        variant="caption"
        color="textSecondary"
        style={{ marginTop: 4, marginBottom: 8, lineHeight: 17 }}
      >
        Managed automatically by Android AICore on your Tensor TPU. Works inside
        Cadence even if you uninstall Google AI Edge Gallery or skip downloading
        Gemma 4 files.
      </AppText>

      <View style={styles.list}>
        {models.map((model) => {
          const isSelected =
            selectedOnDeviceModel?.toLowerCase() === model.id.toLowerCase();
          const statusBadge = model.available
            ? { label: "Ready on TPU", variant: "success" as const }
            : model.status === "downloading"
              ? { label: "Updating", variant: "primary" as const }
              : { label: "Managed by Android", variant: "primary" as const };

          return (
            <View
              key={model.id}
              style={[
                styles.card,
                {
                  backgroundColor: colors.background,
                  borderColor: isSelected ? colors.primary : colors.border,
                  borderRadius: radius.md,
                },
              ]}
            >
              <View style={styles.topRow}>
                <View style={{ flex: 1, paddingRight: 8 }}>
                  <AppText variant="body" weight="bold">
                    {model.label}
                  </AppText>
                  {model.baseModelName ? (
                    <AppText variant="caption" color="textSecondary">
                      System model: {model.baseModelName}
                    </AppText>
                  ) : null}
                </View>
                <AppBadge
                  label={statusBadge.label}
                  variant={statusBadge.variant}
                />
              </View>

              <AppText
                variant="caption"
                color="textSecondary"
                style={{ marginTop: 4, lineHeight: 17 }}
              >
                {model.description}
              </AppText>

              <View style={styles.actionRow}>
                <TouchableOpacity
                  disabled={isSaving}
                  onPress={() => void onSelectModel(model.id)}
                  style={[
                    styles.selectBtn,
                    {
                      backgroundColor: isSelected
                        ? colors.primary
                        : colors.surfaceMuted,
                      borderColor: isSelected ? colors.primary : colors.border,
                      borderRadius: radius.md,
                      opacity: isSaving ? 0.5 : 1,
                    },
                  ]}
                >
                  {isSelected ? <Check size={14} color="#ffffff" /> : null}
                  <AppText
                    variant="caption"
                    weight="bold"
                    style={{
                      color: isSelected ? "#ffffff" : colors.textPrimary,
                      marginLeft: isSelected ? 6 : 0,
                    }}
                  >
                    {isSelected
                      ? "Selected for Phone AI"
                      : "Use This Built-in Model"}
                  </AppText>
                </TouchableOpacity>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginBottom: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  list: {
    gap: 8,
  },
  card: {
    borderWidth: 1,
    padding: 12,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  actionRow: {
    flexDirection: "row",
    marginTop: 10,
  },
  selectBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 9,
    minHeight: 38,
  },
});
