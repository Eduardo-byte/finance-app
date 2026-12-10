import {
  AiModelOption,
  AiModelsDiscoveryResponse,
  DEFAULT_MODELS,
} from "../types/ai";

export interface DirectLanOllamaDiscovery {
  reachable: boolean;
  activeHost: string | null;
  installedModels: string[];
}

export const DEFAULT_OLLAMA_MODEL = "gemma4:latest";

export function mergeDirectLanOllamaModels(
  baseModels: AiModelOption[],
  lanDiscovery: DirectLanOllamaDiscovery | null,
): AiModelOption[] {
  if (
    !lanDiscovery ||
    !lanDiscovery.reachable ||
    lanDiscovery.installedModels.length === 0
  ) {
    return baseModels;
  }

  const installedLower = new Set(
    lanDiscovery.installedModels.map((tag) => tag.trim().toLowerCase()),
  );

  const updated = baseModels.map((entry) => {
    if (entry.provider === "auto") {
      return { ...entry, available: true };
    }
    if (entry.provider !== "ollama") {
      return entry;
    }
    const isInstalled = installedLower.has(entry.model.toLowerCase());
    return {
      ...entry,
      available: entry.available || isInstalled,
    };
  });

  const existingOllamaLower = new Set(
    updated
      .filter((entry) => entry.provider === "ollama")
      .map((entry) => entry.model.toLowerCase()),
  );

  for (const rawTag of lanDiscovery.installedModels) {
    const cleaned = rawTag.trim();
    const lower = cleaned.toLowerCase();
    if (!cleaned || existingOllamaLower.has(lower)) continue;
    existingOllamaLower.add(lower);
    updated.push({
      id: `ollama-${lower.replace(/[^a-z0-9._-]+/g, "-")}`,
      name: `Ollama ${cleaned}`,
      provider: "ollama",
      model: cleaned,
      group: "ollama",
      tier: "Installed Local",
      bestFor: "Installed on your home Wi-Fi Mac Ollama",
      isDefault: lower === DEFAULT_OLLAMA_MODEL,
      available: true,
      discoveredDynamically: true,
    });
  }

  const nonOllama = updated.filter((entry) => entry.provider !== "ollama");
  const ollama = updated.filter((entry) => entry.provider === "ollama");

  return [
    ...nonOllama,
    ...ollama.filter((entry) => entry.available),
    ...ollama.filter((entry) => !entry.available),
  ];
}

export function assembleChatModelOptions(params: {
  serverModels: AiModelOption[] | null | undefined;
  phoneModels: AiModelOption[];
  lanDiscovery?: DirectLanOllamaDiscovery | null;
}): AiModelOption[] {
  const baseServer =
    Array.isArray(params.serverModels) && params.serverModels.length > 0
      ? params.serverModels
      : DEFAULT_MODELS;

  const merged = mergeDirectLanOllamaModels(
    baseServer,
    params.lanDiscovery ?? null,
  );
  const autoOption =
    merged.find((entry) => entry.id === "auto") || DEFAULT_MODELS[0];
  const remainingServer = merged.filter(
    (entry) => entry.id !== "auto" && entry.provider !== "on_device",
  );

  return [autoOption, ...params.phoneModels, ...remainingServer];
}

export function mergeProviderStatusWithDirectLan(
  serverProviders: AiModelsDiscoveryResponse["providers"] | null,
  lanDiscovery: DirectLanOllamaDiscovery | null,
): AiModelsDiscoveryResponse["providers"] {
  const base: AiModelsDiscoveryResponse["providers"] = serverProviders ?? {
    openai: { configured: false, defaultModel: "gpt-5.4-mini" },
    gemini: { configured: false, defaultModel: "gemini-3.8-flash" },
    ollama: {
      reachable: false,
      activeHost: null,
      hostsChecked: 0,
      installedModels: [],
      defaultModel: DEFAULT_OLLAMA_MODEL,
    },
  };

  if (base.ollama.reachable || !lanDiscovery?.reachable) {
    return base;
  }

  return {
    ...base,
    ollama: {
      ...base.ollama,
      reachable: true,
      activeHost: lanDiscovery.activeHost,
      hostsChecked: Math.max(1, base.ollama.hostsChecked),
      installedModels: [...lanDiscovery.installedModels],
      defaultModel: base.ollama.defaultModel || DEFAULT_OLLAMA_MODEL,
    },
  };
}
