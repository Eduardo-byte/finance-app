import React, { useEffect, useState } from "react";
import { StyleSheet, Switch, TouchableOpacity, View } from "react-native";
import {
  ArrowDown,
  ArrowUp,
  Cloud,
  Laptop,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
} from "lucide-react-native";
import { AppBadge } from "../../components/ui/AppBadge";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { useSettingsStore } from "../../store/useSettingsStore";
import { useAppTheme } from "../../theme";
import { AiChatService } from "../services/aiChat";
import { discoverDirectLanOllamaModels } from "../services/aiCredentials";
import {
  DEFAULT_OLLAMA_MODEL,
  mergeProviderStatusWithDirectLan,
} from "../utils/aiModelDiscovery";
import {
  isBuiltInGeminiNanoSupported,
  type InstalledLocalModel,
  type LocalAiDeviceCapabilities,
} from "../services/localAiModule";
import {
  AI_PROVIDER_LABELS,
  AI_PROVIDER_ORDER_PRESETS,
  AiModelsDiscoveryResponse,
  AiProviderTier,
  AiTierPresetChoice,
} from "../types/ai";
import { AiTierModelSelector } from "./AiTierModelSelector";

interface AiRoutingSettingsCardProps {
  localCapabilities?: LocalAiDeviceCapabilities | null;
  installedLocalModels?: InstalledLocalModel[];
}

export const AiRoutingSettingsCard = ({
  localCapabilities = null,
  installedLocalModels = [],
}: AiRoutingSettingsCardProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const {
    aiProviderOrder,
    aiLocalOnly,
    aiTierModels,
    personalOllamaLanUrl,
    isSaving,
    setAiProviderOrder,
    moveAiProvider,
    setAiLocalOnly,
    setAiTierModel,
  } = useSettingsStore();
  const [providerStatus, setProviderStatus] = useState<
    AiModelsDiscoveryResponse["providers"] | null
  >(null);

  useEffect(() => {
    let active = true;
    const loadProviderStatus = async () => {
      const [serverRes, lanRes] = await Promise.allSettled([
        AiChatService.getModels(),
        personalOllamaLanUrl
          ? discoverDirectLanOllamaModels(personalOllamaLanUrl)
          : Promise.resolve(null),
      ]);
      if (!active) return;

      const serverProviders =
        serverRes.status === "fulfilled" && serverRes.value?.providers
          ? serverRes.value.providers
          : null;
      const lanDiscovery = lanRes.status === "fulfilled" ? lanRes.value : null;
      setProviderStatus(
        mergeProviderStatusWithDirectLan(serverProviders, lanDiscovery),
      );
    };
    void loadProviderStatus();
    return () => {
      active = false;
    };
  }, [personalOllamaLanUrl]);

  const renderTierIcon = (provider: AiProviderTier) => {
    if (provider === "on_device") {
      return <Smartphone size={15} color={colors.primary} />;
    }
    if (provider === "ollama") {
      return <Laptop size={15} color={colors.primary} />;
    }
    if (provider === "openai") {
      return <Cloud size={15} color={colors.textSecondary} />;
    }
    return <Sparkles size={15} color={colors.textSecondary} />;
  };

  const getStatusBadge = (
    provider: AiProviderTier,
  ): {
    label: string;
    variant: "success" | "neutral" | "warning" | "primary";
  } => {
    if (provider === "on_device") {
      if (installedLocalModels.length > 0) {
        return {
          label: `Installed (${installedLocalModels.length})`,
          variant: "success",
        };
      }
      if (localCapabilities?.aicoreAvailable) {
        return { label: "Gemini Nano 4", variant: "success" };
      }
      if (localCapabilities && !localCapabilities.nativeModuleAvailable) {
        return { label: "App Build", variant: "neutral" };
      }
      return { label: "Setup Below", variant: "warning" };
    }

    if (aiLocalOnly && (provider === "openai" || provider === "gemini")) {
      return { label: "Paused", variant: "warning" };
    }

    if (!providerStatus) return { label: "Checking", variant: "neutral" };

    if (provider === "openai") {
      return providerStatus.openai.configured
        ? { label: "Ready", variant: "success" }
        : { label: "Not set", variant: "neutral" };
    }
    if (provider === "gemini") {
      return providerStatus.gemini.configured
        ? { label: "Ready", variant: "success" }
        : { label: "Not set", variant: "neutral" };
    }
    return providerStatus.ollama.reachable
      ? {
          label: `Online (${providerStatus.ollama.installedModels.length})`,
          variant: "success",
        }
      : { label: "Offline", variant: "neutral" };
  };

  const getDefaultModelLabel = (provider: AiProviderTier): string => {
    if (provider === "on_device") {
      return localCapabilities?.recommendedModel === "gemma-4-e4b"
        ? "gemma-4-e4b"
        : "gemma-4-e2b";
    }
    if (provider === "ollama") {
      return providerStatus?.ollama.defaultModel || DEFAULT_OLLAMA_MODEL;
    }
    if (provider === "openai") {
      return providerStatus?.openai.defaultModel || "gpt-5.4-mini";
    }
    return providerStatus?.gemini.defaultModel || "gemini-3.8-flash";
  };

  const getExtraPresetsForTier = (
    provider: AiProviderTier,
  ): AiTierPresetChoice[] => {
    if (
      provider !== "on_device" ||
      !isBuiltInGeminiNanoSupported(localCapabilities)
    ) {
      return [];
    }
    const models = localCapabilities?.aicoreModels ?? [];
    if (models.length > 0) {
      return models.map((model) => ({
        model: model.id,
        label: model.label,
        note: "0 GB · Built-in TPU",
      }));
    }
    return [
      {
        model: "aicore:full",
        label: "Gemini Nano 4 Full [TPU]",
        note: "0 GB · Built-in TPU",
      },
    ];
  };

  const getDiscoveredModelsForTier = (provider: AiProviderTier): string[] => {
    if (provider === "on_device") {
      return installedLocalModels.map((model) => model.fileName);
    }
    if (provider === "ollama") {
      return providerStatus?.ollama.installedModels ?? [];
    }
    return [];
  };

  const isPresetActive = (order: AiProviderTier[]) =>
    order.length === aiProviderOrder.length &&
    order.every((item, idx) => aiProviderOrder[idx] === item);

  return (
    <AppCard variant="default" style={{ marginBottom: spacing.md }}>
      <View style={styles.titleRow}>
        <SlidersHorizontal size={18} color={colors.primary} />
        <AppText
          variant="cardTitle"
          weight="bold"
          style={{ marginLeft: spacing.xs }}
        >
          AI Provider Priority
        </AppText>
      </View>

      <AppText
        variant="caption"
        color="textSecondary"
        style={{ marginTop: 4, marginBottom: spacing.sm, lineHeight: 18 }}
      >
        Choose whether your phone, your Mac, or cloud AI answers first in Auto
        mode. Your choices save to your own profile independently from your
        partner.
      </AppText>

      <View style={styles.presetRow}>
        {AI_PROVIDER_ORDER_PRESETS.map((preset) => {
          const active = isPresetActive(preset.order);
          return (
            <TouchableOpacity
              key={preset.id}
              disabled={isSaving}
              onPress={() => void setAiProviderOrder(preset.order)}
              style={[
                styles.presetBtn,
                {
                  backgroundColor: active
                    ? colors.primary
                    : colors.surfaceMuted,
                  borderColor: active ? colors.primary : colors.border,
                  borderRadius: radius.md,
                },
              ]}
            >
              <AppText
                variant="caption"
                weight="bold"
                style={{ color: active ? "#ffffff" : colors.textPrimary }}
              >
                {preset.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      <View
        style={[
          styles.localOnlyBox,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor: aiLocalOnly ? colors.primary : colors.border,
            borderRadius: radius.md,
          },
        ]}
      >
        <View style={styles.localOnlyTextCol}>
          <View style={styles.titleRow}>
            <ShieldCheck size={15} color={colors.primary} />
            <AppText
              variant="caption"
              weight="bold"
              style={{ marginLeft: 6 }}
            >
              Local Only — Never Call Paid Cloud
            </AppText>
          </View>
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: 2, lineHeight: 16 }}
          >
            {aiLocalOnly
              ? "Active: OpenAI and Gemini are skipped. Only your phone and Mac Ollama will run."
              : "Keep AI on your phone and Mac only, skipping paid OpenAI and Gemini fallbacks."}
          </AppText>
        </View>
        <Switch
          value={aiLocalOnly}
          disabled={isSaving}
          onValueChange={(value) => void setAiLocalOnly(value)}
          trackColor={{ false: colors.border, true: colors.primary }}
          thumbColor="#ffffff"
          accessibilityLabel="Local Only — Never Call Paid Cloud"
        />
      </View>

      <View style={[styles.orderList, { borderTopColor: colors.border }]}>
        {aiProviderOrder.map((provider, index) => {
          const badge = getStatusBadge(provider);
          return (
            <View
              key={provider}
              style={[
                styles.orderCard,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                },
              ]}
            >
              <View style={styles.orderRow}>
                <View style={styles.orderLeft}>
                  <View
                    style={[
                      styles.rankCircle,
                      { backgroundColor: colors.primary },
                    ]}
                  >
                    <AppText
                      variant="caption"
                      weight="bold"
                      style={{ color: "#ffffff" }}
                    >
                      {index + 1}
                    </AppText>
                  </View>
                  <View style={styles.iconSpacer}>
                    {renderTierIcon(provider)}
                  </View>
                  <View style={{ flex: 1 }}>
                    <AppText variant="body" weight="semibold" numberOfLines={1}>
                      {AI_PROVIDER_LABELS[provider]}
                    </AppText>
                  </View>
                </View>

                <View style={styles.orderRight}>
                  <AppBadge label={badge.label} variant={badge.variant} />
                  <TouchableOpacity
                    onPress={() => void moveAiProvider(index, "up")}
                    disabled={isSaving || index === 0}
                    style={[
                      styles.arrowBtn,
                      {
                        borderColor: colors.border,
                        opacity: isSaving || index === 0 ? 0.35 : 1,
                      },
                    ]}
                    accessibilityLabel={`Move ${AI_PROVIDER_LABELS[provider]} up`}
                  >
                    <ArrowUp size={14} color={colors.textPrimary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => void moveAiProvider(index, "down")}
                    disabled={isSaving || index === aiProviderOrder.length - 1}
                    style={[
                      styles.arrowBtn,
                      {
                        borderColor: colors.border,
                        opacity:
                          isSaving || index === aiProviderOrder.length - 1
                            ? 0.35
                            : 1,
                      },
                    ]}
                    accessibilityLabel={`Move ${AI_PROVIDER_LABELS[provider]} down`}
                  >
                    <ArrowDown size={14} color={colors.textPrimary} />
                  </TouchableOpacity>
                </View>
              </View>

              <AiTierModelSelector
                tier={provider}
                selectedModel={aiTierModels[provider]}
                defaultModelLabel={getDefaultModelLabel(provider)}
                discoveredModels={getDiscoveredModelsForTier(provider)}
                extraPresetChoices={getExtraPresetsForTier(provider)}
                disabled={isSaving}
                onSelectModel={(modelName) =>
                  setAiTierModel(provider, modelName)
                }
              />
            </View>
          );
        })}
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  presetRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 12,
  },
  presetBtn: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    minHeight: 38,
    justifyContent: "center",
  },
  localOnlyBox: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
    gap: 10,
  },
  localOnlyTextCol: {
    flex: 1,
  },
  orderList: {
    borderTopWidth: 1,
    paddingTop: 10,
    gap: 10,
  },
  orderCard: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  orderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  orderLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  rankCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  iconSpacer: {
    marginHorizontal: 8,
  },
  orderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  arrowBtn: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 7,
    minWidth: 32,
    minHeight: 32,
    alignItems: "center",
    justifyContent: "center",
  },
});
