import { Alert } from "react-native";
import { create } from "zustand";
import {
  AiProviderTier,
  AiTierModelPreferences,
  DEFAULT_AI_PROVIDER_ORDER,
} from "../ai/types/ai";
import { clearPageAiInsightCache } from "../ai/components/PageAiInsight";
import { AiCredentialsService } from "../ai/services/aiCredentials";
import {
  UserProfileResponse,
  UserRole,
  UserService,
} from "../services/user/user";
import { useThemeStore } from "./useThemeStore";

const VALID_PROVIDER_TIERS = new Set<AiProviderTier>([
  "on_device",
  "ollama",
  "openai",
  "gemini",
]);

function isProviderTier(value: string): value is AiProviderTier {
  return VALID_PROVIDER_TIERS.has(value as AiProviderTier);
}

export function normalizeProviderOrderList(
  raw: readonly string[] | null | undefined,
): AiProviderTier[] {
  if (!Array.isArray(raw)) return [...DEFAULT_AI_PROVIDER_ORDER];
  const valid: AiProviderTier[] = [];
  for (const item of raw) {
    const cleaned = typeof item === "string" ? item.trim().toLowerCase() : "";
    const mapped =
      cleaned === "local"
        ? "ollama"
        : cleaned === "phone"
          ? "on_device"
          : cleaned;
    if (isProviderTier(mapped) && !valid.includes(mapped)) {
      valid.push(mapped);
    }
  }
  for (const fallback of DEFAULT_AI_PROVIDER_ORDER) {
    if (!valid.includes(fallback)) valid.push(fallback);
  }
  return valid;
}

export function normalizeTierModels(
  raw: unknown,
): AiTierModelPreferences {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {};
  }
  const normalized: AiTierModelPreferences = {};
  for (const [rawKey, rawValue] of Object.entries(
    raw as Record<string, unknown>,
  )) {
    const tier = rawKey.trim().toLowerCase();
    if (!isProviderTier(tier) || typeof rawValue !== "string") {
      continue;
    }
    const trimmed = rawValue.trim();
    if (trimmed.length > 0 && trimmed.length <= 120) {
      normalized[tier] = trimmed;
    }
  }
  return normalized;
}

// Monotonic guards prevent stale GET/PUT responses from clobbering newer edits or leaking across logout
let sessionGeneration = 0;
let insightsSeq = 0;
let providerOrderSeq = 0;
let localOnlySeq = 0;
let tierModelsSeq = 0;
let selectedModelSeq = 0;

interface SettingsState {
  userRole: UserRole;
  personalOllamaLanUrl: string | null;
  showAiInsights: boolean;
  aiProviderOrder: AiProviderTier[];
  aiLocalOnly: boolean;
  aiTierModels: AiTierModelPreferences;
  selectedAiModelId: string;
  isLoaded: boolean;
  isSaving: boolean;
  setPersonalOllamaLanUrl: (url: string | null) => void;
  setUserRole: (role: UserRole) => void;
  hydrateFromProfile: (
    profile: Partial<UserProfileResponse> | null,
    guards?: {
      generation?: number;
      insightsSeq?: number;
      providerOrderSeq?: number;
      localOnlySeq?: number;
      tierModelsSeq?: number;
      selectedModelSeq?: number;
    },
  ) => void;
  loadSettings: () => Promise<void>;
  resetSettings: () => void;
  setAiInsights: (show: boolean) => Promise<void>;
  setAiProviderOrder: (order: AiProviderTier[]) => Promise<void>;
  moveAiProvider: (index: number, direction: "up" | "down") => Promise<void>;
  setAiLocalOnly: (localOnly: boolean) => Promise<void>;
  setAiTierModel: (
    tier: AiProviderTier,
    modelName: string | null,
  ) => Promise<void>;
  setSelectedAiModelId: (modelId: string) => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set, get) => ({
  userRole: "user",
  personalOllamaLanUrl: null,
  showAiInsights: false,
  aiProviderOrder: [...DEFAULT_AI_PROVIDER_ORDER],
  aiLocalOnly: false,
  aiTierModels: {},
  selectedAiModelId: "auto",
  isLoaded: false,
  isSaving: false,

  setPersonalOllamaLanUrl: (url: string | null) => {
    const clean = typeof url === "string" && url.trim().length > 0 ? url.trim() : null;
    set({ personalOllamaLanUrl: clean });
  },

  setUserRole: (role: UserRole) => {
    set({ userRole: role });
  },

  hydrateFromProfile: (profile, guards) => {
    if (!profile) return;
    if (
      guards?.generation !== undefined &&
      guards.generation !== sessionGeneration
    ) {
      return;
    }

    const nextState: Partial<SettingsState> = { isLoaded: true };
    if (profile.role === "super_admin" || profile.role === "user") {
      nextState.userRole = profile.role;
    }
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
      typeof profile.ai_local_only === "boolean" &&
      (guards?.localOnlySeq === undefined ||
        guards.localOnlySeq === localOnlySeq)
    ) {
      nextState.aiLocalOnly = profile.ai_local_only;
    }
    if (
      profile.ai_tier_models !== undefined &&
      (guards?.tierModelsSeq === undefined ||
        guards.tierModelsSeq === tierModelsSeq)
    ) {
      nextState.aiTierModels = normalizeTierModels(profile.ai_tier_models);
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
    const startLocalOnlySeq = localOnlySeq;
    const startTierModelsSeq = tierModelsSeq;
    const startModelSeq = selectedModelSeq;

    try {
      const [profileRes, credsRes] = await Promise.allSettled([
        UserService.getProfile(),
        AiCredentialsService.getStatus(),
      ]);
      if (profileRes.status === "fulfilled" && profileRes.value) {
        get().hydrateFromProfile(profileRes.value, {
          generation: startGeneration,
          insightsSeq: startInsightsSeq,
          providerOrderSeq: startOrderSeq,
          localOnlySeq: startLocalOnlySeq,
          tierModelsSeq: startTierModelsSeq,
          selectedModelSeq: startModelSeq,
        });
      }
      if (
        credsRes.status === "fulfilled" &&
        credsRes.value &&
        startGeneration === sessionGeneration
      ) {
        const ollama = credsRes.value.credentials?.ollama;
        set({
          userRole: credsRes.value.role,
          personalOllamaLanUrl:
            ollama?.configured &&
            ollama.connectionMode === "direct_lan" &&
            ollama.baseUrl
              ? ollama.baseUrl
              : null,
        });
      }
    } catch (e) {
      console.error("[SETTINGS STORE] Failed to load profile preferences:", e);
    }
  },

  resetSettings: () => {
    sessionGeneration += 1;
    insightsSeq += 1;
    providerOrderSeq += 1;
    localOnlySeq += 1;
    tierModelsSeq += 1;
    selectedModelSeq += 1;
    clearPageAiInsightCache();
    set({
      userRole: "user",
      personalOllamaLanUrl: null,
      showAiInsights: false,
      aiProviderOrder: [...DEFAULT_AI_PROVIDER_ORDER],
      aiLocalOnly: false,
      aiTierModels: {},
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

  setAiProviderOrder: async (order: AiProviderTier[]) => {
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

  setAiLocalOnly: async (localOnly: boolean) => {
    const startGeneration = sessionGeneration;
    const seq = ++localOnlySeq;
    const previous = get().aiLocalOnly;
    set({ aiLocalOnly: localOnly, isSaving: true });
    try {
      const updated = await UserService.updateProfile({
        ai_local_only: localOnly,
      });
      if (startGeneration !== sessionGeneration || seq !== localOnlySeq) {
        return;
      }
      if (typeof updated?.ai_local_only === "boolean") {
        set({ aiLocalOnly: updated.ai_local_only, isSaving: false });
      } else {
        set({ isSaving: false });
      }
    } catch (e) {
      console.error("[SETTINGS STORE] Failed to save Local Only setting:", e);
      if (startGeneration !== sessionGeneration || seq !== localOnlySeq) {
        return;
      }
      set({ aiLocalOnly: previous, isSaving: false });
      Alert.alert(
        "Could not save Local Only setting",
        "We couldn't save your Local Only AI preference right now. Please try again.",
      );
    }
  },

  setAiTierModel: async (tier: AiProviderTier, modelName: string | null) => {
    const startGeneration = sessionGeneration;
    const seq = ++tierModelsSeq;
    const previous = { ...get().aiTierModels };
    const next: AiTierModelPreferences = { ...previous };
    const trimmed = typeof modelName === "string" ? modelName.trim() : "";

    if (trimmed.length > 0) {
      next[tier] = trimmed;
    } else {
      delete next[tier];
    }

    set({ aiTierModels: next, isSaving: true });
    try {
      const updated = await UserService.updateProfile({
        ai_tier_models: next,
      });
      if (startGeneration !== sessionGeneration || seq !== tierModelsSeq) {
        return;
      }
      if (updated?.ai_tier_models !== undefined) {
        set({
          aiTierModels: normalizeTierModels(updated.ai_tier_models),
          isSaving: false,
        });
      } else {
        set({ isSaving: false });
      }
    } catch (e) {
      console.error("[SETTINGS STORE] Failed to save tier model override:", e);
      if (startGeneration !== sessionGeneration || seq !== tierModelsSeq) {
        return;
      }
      set({ aiTierModels: previous, isSaving: false });
      Alert.alert(
        "Could not save model choice",
        "We couldn't save your preferred model for this tier right now. Please try again.",
      );
    }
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
