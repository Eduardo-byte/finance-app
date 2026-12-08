import React, { useEffect, useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { ArrowUp, ArrowDown, SlidersHorizontal } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { AppBadge } from "../../components/ui/AppBadge";
import { useSettingsStore } from "../../store/useSettingsStore";
import { AiChatService } from "../services/aiChat";
import {
  AI_PROVIDER_LABELS,
  AI_PROVIDER_ORDER_PRESETS,
  AiCloudOrLocalProvider,
  AiModelsDiscoveryResponse,
} from "../types/ai";

export const AiRoutingSettingsCard = () => {
  const { colors, spacing, radius } = useAppTheme();
  const { aiProviderOrder, isSaving, setAiProviderOrder, moveAiProvider } =
    useSettingsStore();
  const [providerStatus, setProviderStatus] = useState<
    AiModelsDiscoveryResponse["providers"] | null
  >(null);

  useEffect(() => {
    let active = true;
    AiChatService.getModels()
      .then((res) => {
        if (active && res?.providers) {
          setProviderStatus(res.providers);
        }
      })
      .catch(() => {
        // Keep offline-safe defaults when backend is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const getStatusBadge = (
    provider: AiCloudOrLocalProvider,
  ): { label: string; variant: "success" | "neutral" | "danger" } => {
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

  const isPresetActive = (order: AiCloudOrLocalProvider[]) =>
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
        Choose which AI provider answers first in Auto mode. You can also tap
        any specific model button directly inside AI Chat.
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

      <View style={[styles.orderList, { borderTopColor: colors.border }]}>
        {aiProviderOrder.map((provider, index) => {
          const badge = getStatusBadge(provider);
          return (
            <View
              key={provider}
              style={[
                styles.orderRow,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                },
              ]}
            >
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
                <View style={{ marginLeft: spacing.sm, flex: 1 }}>
                  <AppText variant="body" weight="semibold">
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
    paddingVertical: 7,
  },
  orderList: {
    borderTopWidth: 1,
    paddingTop: 10,
    gap: 8,
  },
  orderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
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
  orderRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  arrowBtn: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 5,
  },
});
