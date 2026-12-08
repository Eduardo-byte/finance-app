import { Alert } from "react-native";
import { create } from "zustand";
import {
  AiCloudOrLocalProvider,
  DEFAULT_AI_PROVIDER_ORDER,
} from "../ai/types/ai";
import { clearPageAiInsightCache } from "../ai/components/PageAiInsight";
import { UserProfileResponse, UserService } from "../services/user/user";
import { useThemeStore } from "./useThemeStore";

export function normalizeProviderOrderList(
  raw: readonly string[] | null | undefined,
): AiCloudOrLocalProvider[] {
  if (!Array.isArray(raw)) return [...DEFAULT_AI_PROVIDER_ORDER];
  const valid: AiCloudOrLocalProvider[] = [];
  for (const item of raw) {
    if (
      (item === "openai" || item === "gemini" || item === "ollama") &&
      !valid.includes(item)
    ) {
      valid.push(item);
    }
  }
  for (const fallback of DEFAULT_AI_PROVIDER_ORDER) {
    if (!valid.includes(fallback)) valid.push(fallback);
  }
  return valid;
}

// Monotonic guards prevent stale GET/PUT responses from clobbering newer edits or leaking across logout
let sessionGeneration = 0;
let insightsSeq = 0;
let providerOrderSeq = 0;
let selectedModelSeq = 0;

interface SettingsState {
  showAiInsights: boolean;
  aiProviderOrder: AiCloudOrLocalProvider[];
  selectedAiModelId: string;
  isLoaded: boolean;
  isSaving: boolean;
  hydrateFromProfile: (
    profile: Partial<UserProfileResponse> | null,
    guards?: {
      generation?: number;
      insightsSeq?: number;
      providerOrderSeq?: number;
      selectedModelSeq?: number;
    },
  ) => void;
  loadSettings: () => Promise<void>;
  resetSettings: () => void;
  setAiInsights: (show: boolean) => Promise<void>;
  setAiProviderOrder: (order: AiCloudOrLocalProvider[]) => Promise<void>;
  moveAiProvider: (index: number, direction: "up" | "down") => Promise<void>;
  setSelectedAiModelId: (modelId: string) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  showAiInsights: false,
  aiProviderOrder: [...DEFAULT_AI_PROVIDER_ORDER],
  selectedAiModelId: "auto",
  isLoaded: false,
  isSaving: false,

  hydrateFromProfile: (profile, guards) => {
    if (!profile) return;
    if (
      guards?.generation !== undefined &&
      guards.generation !== sessionGeneration
    ) {
      return;
    }

    const nextState: Partial<SettingsState> = { isLoaded: true };
    if (
      typeof profile.show_ai_insights === "boolean" &&
      (guards?.insightsSeq === undefined || guards.insightsSeq === insightsSeq)
    ) {
      nextState.showAiInsights = profile.show_ai_insights;
    }
    if (
      Array.isArray(profile.ai_provider_order) &&
      (guards?.providerOrderSeq === undefined ||
        guards.providerOrderSeq === providerOrderSeq)
    ) {
      nextState.aiProviderOrder = normalizeProviderOrderList(
        profile.ai_provider_order,
      );
    }
    if (
      typeof profile.selected_ai_model_id === "string" &&
      profile.selected_ai_model_id.trim().length > 0 &&
      (guards?.selectedModelSeq === undefined ||
        guards.selectedModelSeq === selectedModelSeq)
    ) {
      nextState.selectedAiModelId = profile.selected_ai_model_id.trim();
    }

    set(nextState);

    if (profile.theme_mode === "dark" || profile.theme_mode === "light") {
      useThemeStore.getState().setDarkMode(profile.theme_mode === "dark");
    }
  },

  loadSettings: async () => {
    const startGeneration = sessionGeneration;
    const startInsightsSeq = insightsSeq;
    const startOrderSeq = providerOrderSeq;
    const startModelSeq = selectedModelSeq;

    try {
      const profile = await UserService.getProfile();
      get().hydrateFromProfile(profile, {
        generation: startGeneration,
        insightsSeq: startInsightsSeq,
        providerOrderSeq: startOrderSeq,
        selectedModelSeq: startModelSeq,
      });
    } catch (e) {
      console.error("[SETTINGS STORE] Failed to load profile preferences:", e);
    }
  },

  resetSettings: () => {
    sessionGeneration += 1;
    insightsSeq += 1;
    providerOrderSeq += 1;
    selectedModelSeq += 1;
    clearPageAiInsightCache();
    set({
      showAiInsights: false,
      aiProviderOrder: [...DEFAULT_AI_PROVIDER_ORDER],
      selectedAiModelId: "auto",
      isLoaded: false,
      isSaving: false,
    });
    useThemeStore.getState().setDarkMode(false);
  },

  setAiInsights: async (show: boolean) => {
    const startGeneration = sessionGeneration;
    const seq = ++insightsSeq;
    const previous = get().showAiInsights;
    set({ showAiInsights: show, isSaving: true });
    try {
      const updated = await UserService.updateProfile({
        show_ai_insights: show,
      });
      if (startGeneration !== sessionGeneration || seq !== insightsSeq) return;
      if (typeof updated?.show_ai_insights === "boolean") {
        set({ showAiInsights: updated.show_ai_insights, isSaving: false });
      } else {
        set({ isSaving: false });
      }
    } catch (e) {
      console.error("[SETTINGS STORE] Failed to save AI insights setting:", e);
      if (startGeneration !== sessionGeneration || seq !== insightsSeq) return;
      set({ showAiInsights: previous, isSaving: false });
      Alert.alert(
        "Could not save setting",
        "We couldn't update your Smart AI Insights setting right now. Please try again.",
      );
    }
  },

  setAiProviderOrder: async (order: AiCloudOrLocalProvider[]) => {
    const startGeneration = sessionGeneration;
    const seq = ++providerOrderSeq;
    const previous = get().aiProviderOrder;
    const normalized = normalizeProviderOrderList(order);
    set({ aiProviderOrder: normalized, isSaving: true });
    try {
      const updated = await UserService.updateProfile({
        ai_provider_order: normalized,
      });
      if (startGeneration !== sessionGeneration || seq !== providerOrderSeq) {
        return;
      }
      if (Array.isArray(updated?.ai_provider_order)) {
        set({
          aiProviderOrder: normalizeProviderOrderList(
            updated.ai_provider_order,
          ),
          isSaving: false,
        });
      } else {
        set({ isSaving: false });
      }
    } catch (e) {
      console.error("[SETTINGS STORE] Failed to save AI provider order:", e);
      if (startGeneration !== sessionGeneration || seq !== providerOrderSeq) {
        return;
      }
      set({ aiProviderOrder: previous, isSaving: false });
      Alert.alert(
        "Could not save provider order",
        "We couldn't save your AI provider priority right now. Please try again.",
      );
    }
  },

  moveAiProvider: async (index: number, direction: "up" | "down") => {
    const current = [...get().aiProviderOrder];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (
      index < 0 ||
      index >= current.length ||
      targetIndex < 0 ||
      targetIndex >= current.length
    ) {
      return;
    }
    const [moved] = current.splice(index, 1);
    current.splice(targetIndex, 0, moved);
    await get().setAiProviderOrder(current);
  },

  setSelectedAiModelId: async (modelId: string) => {
    const startGeneration = sessionGeneration;
    const seq = ++selectedModelSeq;
    const previous = get().selectedAiModelId;
    const cleanId = modelId.trim() || "auto";
    set({ selectedAiModelId: cleanId, isSaving: true });
    try {
      const updated = await UserService.updateProfile({
        selected_ai_model_id: cleanId,
      });
      if (startGeneration !== sessionGeneration || seq !== selectedModelSeq) {
        return;
      }
      if (
        typeof updated?.selected_ai_model_id === "string" &&
        updated.selected_ai_model_id.trim().length > 0
      ) {
        set({
          selectedAiModelId: updated.selected_ai_model_id.trim(),
          isSaving: false,
        });
      } else {
        set({ isSaving: false });
      }
    } catch (e) {
      console.error("[SETTINGS STORE] Failed to save selected AI model:", e);
      if (startGeneration !== sessionGeneration || seq !== selectedModelSeq) {
        return;
      }
      set({ selectedAiModelId: previous, isSaving: false });
      Alert.alert(
        "Could not save model choice",
        "We couldn't save your preferred AI model right now. Please try again.",
      );
    }
  },
}));
