import {
  LocalAiModuleService,
  isBuiltInGeminiNanoSupported,
  type AiCoreModelInfo,
  type AiCoreVariant,
  type InstalledLocalModel,
  type LocalAiDeviceCapabilities,
  type LocalAiModelKey,
} from "./localAiModule";
import {
  DEFAULT_AI_PROVIDER_ORDER,
  type AiCloudOrLocalProvider,
  type AiModelOption,
  type AiProviderTier,
  type AiTierModelPreferences,
} from "../types/ai";

export interface LocalAiToolCall {
  type: string;
  parameters?: Record<string, unknown>;
}

export interface LocalAiContextRequest {
  includeDashboardSummary?: boolean;
  requestedTools?: LocalAiToolCall[];
}

export interface LocalAiContextResponse {
  systemPrompt: string;
  loadedTools: string[];
  localOnly: boolean;
  aiProviderOrder: AiProviderTier[];
  aiTierModels: AiTierModelPreferences;
}

export interface LocalAiInterpretRequest {
  rawResponse: string;
  executedTools?: LocalAiToolCall[];
  providerUsed?: string;
  modelUsed?: string;
}

export interface LocalAiChatHistoryMessage {
  role: string;
  content: string;
}

export interface LocalAiChatRequest {
  message: string;
  history: LocalAiChatHistoryMessage[];
  provider?: string;
  model?: string;
  providerOrder?: AiProviderTier[];
  strictProviderOrder?: boolean;
  aiLocalOnly?: boolean;
  aiTierModels?: AiTierModelPreferences;
  personalOllamaLanUrl?: string | null;
}

export interface LocalAiChatResponse {
  reply: string;
  actionExecuted?: { type?: string; data?: Record<string, unknown> } | null;
  actionsExecuted?: unknown[];
  draft?: Record<string, unknown> | null;
  choices?: { text: string; value: string }[] | null;
  nextSteps?: { text: string; value: string }[] | null;
  providerUsed?: string;
  modelUsed?: string;
}

export interface LocalAiInterpretResponse {
  status: "final" | "needs_tool_followup";
  executedTools: LocalAiToolCall[];
  systemPrompt?: string;
  toolSummaryMessage?: string;
  response?: LocalAiChatResponse;
}

export type AiRoutingSegment =
  | { kind: "client" }
  | { kind: "direct_lan" }
  | { kind: "server"; providers: AiCloudOrLocalProvider[] };

export type Tier1ExecutionCandidate =
  | {
      kind: "litert_lm";
      id: string;
      label: string;
      modelPath: string;
      fileName: string;
      modelKey: LocalAiModelKey;
    }
  | {
      kind: "aicore";
      id: string;
      label: string;
      variant: AiCoreVariant;
    };

export interface RoutedAiChatDependencies {
  getCapabilities: () => Promise<LocalAiDeviceCapabilities>;
  loadModel: typeof LocalAiModuleService.loadModel;
  generateText: typeof LocalAiModuleService.generateText;
  generateWithAiCore: typeof LocalAiModuleService.generateWithAiCore;
  fetchLocalContext: (
    payload: LocalAiContextRequest,
  ) => Promise<LocalAiContextResponse>;
  interpretLocalResponse: (
    payload: LocalAiInterpretRequest,
  ) => Promise<LocalAiInterpretResponse>;
  postServerChat: (payload: {
    message: string;
    history: LocalAiChatHistoryMessage[];
    provider?: string;
    model?: string;
    providerOrder?: AiProviderTier[];
    strictProviderOrder?: boolean;
  }) => Promise<LocalAiChatResponse>;
  runDirectLanOllamaChat?: (options: {
    baseUrl: string;
    message: string;
    history: LocalAiChatHistoryMessage[];
    preferredModel?: string;
  }) => Promise<LocalAiChatResponse>;
}

const MAX_LOCAL_TURNS = 3;
const SERVER_PROVIDERS = new Set<AiCloudOrLocalProvider>([
  "ollama",
  "openai",
  "gemini",
]);
const AICORE_VARIANT_PRIORITY: readonly AiCoreVariant[] = [
  "full",
  "fast",
  "full_preview",
  "fast_preview",
];

export class OnDeviceUnavailableError extends Error {
  readonly code: "EXPO_GO" | "MODEL_NOT_INSTALLED" | "INFERENCE_FAILED";

  constructor(
    message: string,
    code: "EXPO_GO" | "MODEL_NOT_INSTALLED" | "INFERENCE_FAILED",
  ) {
    super(message);
    this.name = "OnDeviceUnavailableError";
    this.code = code;
  }
}

function isServerProvider(value: string): value is AiCloudOrLocalProvider {
  return SERVER_PROVIDERS.has(value as AiCloudOrLocalProvider);
}

function normalizeProviderTierOrder(
  rawOrder?: readonly string[],
): AiProviderTier[] {
  const valid: AiProviderTier[] = [];
  if (Array.isArray(rawOrder)) {
    for (const raw of rawOrder) {
      if (typeof raw !== "string") continue;
      const cleaned = raw.trim().toLowerCase();
      const mapped =
        cleaned === "local"
          ? "ollama"
          : cleaned === "phone"
            ? "on_device"
            : cleaned;
      if (
        (mapped === "on_device" || isServerProvider(mapped)) &&
        !valid.includes(mapped as AiProviderTier)
      ) {
        valid.push(mapped as AiProviderTier);
      }
    }
  }
  for (const fallback of DEFAULT_AI_PROVIDER_ORDER) {
    if (!valid.includes(fallback)) {
      valid.push(fallback);
    }
  }
  return valid;
}

/**
 * Splits a 4-tier provider priority list into ordered client (`on_device`) vs
 * server (`ollama`, `openai`, `gemini`) execution segments so hybrid modes like
 * `Mac First` (`Mac -> Phone -> OpenAI -> Gemini`) genuinely execute two free
 * local layers before ever touching paid cloud APIs.
 */
export function buildRoutingSegments(
  providerOrder: readonly string[] | undefined,
  aiLocalOnly = false,
  useDirectLanOllama = false,
): AiRoutingSegment[] {
  const normalized = normalizeProviderTierOrder(providerOrder);
  const filtered = aiLocalOnly
    ? normalized.filter((tier) => tier === "on_device" || tier === "ollama")
    : normalized;

  const segments: AiRoutingSegment[] = [];
  for (const tier of filtered) {
    if (tier === "on_device") {
      segments.push({ kind: "client" });
      continue;
    }

    if (tier === "ollama" && useDirectLanOllama) {
      segments.push({ kind: "direct_lan" });
      continue;
    }

    const last = segments[segments.length - 1];
    if (last && last.kind === "server") {
      last.providers.push(tier);
    } else {
      segments.push({ kind: "server", providers: [tier] });
    }
  }

  return segments;
}

function formatLiteRtLabel(model: InstalledLocalModel): string {
  if (model.inferredModelKey === "gemma-4-e4b") return "Gemma 4 E4B (Phone)";
  if (model.inferredModelKey === "gemma-4-e2b") return "Gemma 4 E2B (Phone)";
  return `${model.fileName} (Phone)`;
}

function toLiteRtCandidate(model: InstalledLocalModel): Tier1ExecutionCandidate {
  return {
    kind: "litert_lm",
    id: `litert:${model.fileName}`,
    label: formatLiteRtLabel(model),
    modelPath: model.filePath,
    fileName: model.fileName,
    modelKey: model.inferredModelKey,
  };
}

function toAiCoreCandidate(model: AiCoreModelInfo): Tier1ExecutionCandidate {
  return {
    kind: "aicore",
    id: model.id,
    label: model.label,
    variant: model.variant,
  };
}

function matchPreferredCandidate(
  preferredModel: string | undefined,
  installedModels: InstalledLocalModel[],
  readyAiCoreModels: AiCoreModelInfo[],
): Tier1ExecutionCandidate | null {
  if (!preferredModel) return null;
  const trimmed = preferredModel.trim();
  if (!trimmed || trimmed === "default") return null;
  const lower = trimmed.toLowerCase();

  if (lower === "aicore") {
    const firstReady =
      AICORE_VARIANT_PRIORITY.map((variant) =>
        readyAiCoreModels.find((item) => item.variant === variant),
      ).find(Boolean) ?? readyAiCoreModels[0];
    return firstReady ? toAiCoreCandidate(firstReady) : null;
  }

  if (lower.startsWith("aicore:")) {
    const requestedVariant = lower.slice("aicore:".length);
    const exact = readyAiCoreModels.find(
      (item) => item.variant.toLowerCase() === requestedVariant,
    );
    return exact ? toAiCoreCandidate(exact) : null;
  }

  const exactFile = installedModels.find(
    (item) =>
      item.fileName.toLowerCase() === lower ||
      item.filePath.toLowerCase() === lower,
  );
  if (exactFile) return toLiteRtCandidate(exactFile);

  const byKey = installedModels.find(
    (item) => item.inferredModelKey.toLowerCase() === lower,
  );
  if (byKey) return toLiteRtCandidate(byKey);

  return null;
}

/**
 * Resolves the RAM-aware Tier-1 on-device candidate sequence:
 * - Honors an explicit preference (`aiTierModels.on_device` or selected chip) first.
 * - Pixel 11 (`>= 11 GB RAM`, AICore ready): Gemma 4 E4B -> Gemma 4 E2B -> AICore TPU (`full` -> `fast` -> previews).
 * - Pixel 9a (`8 GB RAM`, no AICore): Gemma 4 E2B -> optional Gemma 4 E4B (skips unavailable AICore cleanly).
 * - When `strictSingleModel` is true (explicit Phone chip tap), never falls back silently to another model.
 */
export function resolveTier1CandidateChain(
  capabilities: LocalAiDeviceCapabilities,
  preferredModel?: string,
  strictSingleModel = false,
): Tier1ExecutionCandidate[] {
  if (!capabilities.nativeModuleAvailable) {
    return [];
  }

  const installed = Array.isArray(capabilities.installedLocalModels)
    ? capabilities.installedLocalModels
    : [];
  const readyAiCore = Array.isArray(capabilities.aicoreModels)
    ? capabilities.aicoreModels.filter((model) => model.available)
    : [];

  const preferredMatch = matchPreferredCandidate(
    preferredModel,
    installed,
    readyAiCore,
  );

  if (strictSingleModel) {
    return preferredMatch ? [preferredMatch] : [];
  }

  const candidates: Tier1ExecutionCandidate[] = [];
  const seenIds = new Set<string>();
  const pushUnique = (candidate: Tier1ExecutionCandidate | null) => {
    if (!candidate || seenIds.has(candidate.id)) return;
    seenIds.add(candidate.id);
    candidates.push(candidate);
  };

  pushUnique(preferredMatch);

  const keyOrder: LocalAiModelKey[] =
    capabilities.recommendedModel === "gemma-4-e4b"
      ? ["gemma-4-e4b", "gemma-4-e2b", "custom"]
      : ["gemma-4-e2b", "gemma-4-e4b", "custom"];

  for (const key of keyOrder) {
    for (const model of installed) {
      if (model.inferredModelKey === key) {
        pushUnique(toLiteRtCandidate(model));
      }
    }
  }

  if (capabilities.aicoreAvailable && readyAiCore.length > 0) {
    for (const variant of AICORE_VARIANT_PRIORITY) {
      const match = readyAiCore.find((item) => item.variant === variant);
      if (match) {
        pushUnique(toAiCoreCandidate(match));
      }
    }
  } else if (capabilities.aicoreAvailable && readyAiCore.length === 0) {
    pushUnique({
      kind: "aicore",
      id: "aicore:full",
      label: "Gemini Nano 4 Full [TPU]",
      variant: "full",
    });
  }

  return candidates;
}

/**
 * Builds hardware-gated Phone (On-Device) model chips for ModelSelectorBar:
 * - Pixel 11 (AICore supported): shows detected Gemini Nano 4 TPU profiles + Gemma 4 E4B/E2B.
 * - Pixel 9a & Expo Go (no AICore): hides all AICore chips cleanly and orders the RAM-best LiteRT-LM model first.
 */
export function buildOnDeviceModelOptions(
  capabilities: LocalAiDeviceCapabilities | null,
): AiModelOption[] {
  const options: AiModelOption[] = [];
  const nativeReady = Boolean(capabilities?.nativeModuleAvailable);
  const installed = capabilities?.installedLocalModels ?? [];
  const recommended = capabilities?.recommendedModel ?? "gemma-4-e2b";

  if (capabilities && isBuiltInGeminiNanoSupported(capabilities)) {
    const builtInModels = capabilities.aicoreModels ?? [];
    for (const model of builtInModels) {
      options.push({
        id: `on-device-${model.id}`,
        name: model.label,
        provider: "on_device",
        model: model.id,
        group: "on_device",
        tier: "Built-in Pixel TPU",
        bestFor: model.description,
        isDefault: model.variant === "full",
        available: nativeReady && model.available,
        discoveredDynamically: true,
      });
    }
  }

  const liteRtSpecs: {
    key: "gemma-4-e4b" | "gemma-4-e2b";
    id: string;
    name: string;
    tier: string;
    bestFor: string;
  }[] = [
    {
      key: "gemma-4-e4b",
      id: "on-device-gemma-4-e4b",
      name: "Phone Gemma 4 E4B",
      tier: "On-Device 12GB+",
      bestFor: "Private on-device Gemma 4 E4B running inside Cadence",
    },
    {
      key: "gemma-4-e2b",
      id: "on-device-gemma-4-e2b",
      name: "Phone Gemma 4 E2B",
      tier: "On-Device 8GB+",
      bestFor: "Fast private on-device Gemma 4 E2B for 8 GB phones",
    },
  ];

  const orderedSpecs =
    recommended === "gemma-4-e4b"
      ? liteRtSpecs
      : [liteRtSpecs[1], liteRtSpecs[0]];

  for (const spec of orderedSpecs) {
    const isInstalled = installed.some(
      (item) => item.inferredModelKey === spec.key,
    );
    options.push({
      id: spec.id,
      name: spec.name,
      provider: "on_device",
      model: spec.key,
      group: "on_device",
      tier: spec.tier,
      bestFor: spec.bestFor,
      isDefault: spec.key === recommended,
      available: nativeReady && isInstalled,
      discoveredDynamically: isInstalled,
    });
  }

  for (const customModel of installed) {
    if (customModel.inferredModelKey !== "custom") continue;
    options.push({
      id: `on-device-custom-${customModel.fileName}`,
      name: `Phone ${customModel.fileName}`,
      provider: "on_device",
      model: customModel.fileName,
      group: "on_device",
      tier: "Custom On-Device",
      bestFor: "Custom imported .litertlm model on your phone",
      isDefault: false,
      available: nativeReady,
      discoveredDynamically: true,
    });
  }

  return options;
}

export function buildUnavailableOnDeviceMessage(
  capabilities: LocalAiDeviceCapabilities,
  requestedModel?: string,
): string {
  if (!capabilities.nativeModuleAvailable) {
    return "On-device phone AI needs the installed Android app build (Expo Go cannot load native LiteRT-LM or Pixel TPU engines). Switch to Auto (My Order) or a Mac/Cloud model above, or install the Android APK build.";
  }

  const label = requestedModel?.trim() || "An on-device model";
  if (label.toLowerCase().startsWith("aicore")) {
    return "Built-in Gemini Nano 4 TPU is not ready on this phone right now. Open Settings -> On-Device Phone AI Models to check status or download Gemma 4, or switch to Auto (My Order) above.";
  }

  return `${label} is not downloaded on your phone yet. Open Settings -> On-Device Phone AI Models to download or import it, or switch to Auto (My Order) above.`;
}

function formatLocalPrompt(
  history: LocalAiChatHistoryMessage[],
  message: string,
  extraTurnNotes: string[],
): string {
  const recent = history.slice(-6);
  const parts: string[] = [];

  if (recent.length > 0) {
    parts.push("Recent conversation:");
    for (const entry of recent) {
      const speaker = entry.role === "user" ? "User" : "Assistant";
      parts.push(`${speaker}: ${entry.content}`);
    }
  }

  parts.push(`Current user message: ${message}`);

  if (extraTurnNotes.length > 0) {
    parts.push(...extraTurnNotes);
  }

  return parts.join("\n\n");
}

async function invokeTier1Candidate(
  candidate: Tier1ExecutionCandidate,
  prompt: string,
  systemInstruction: string,
  deps: Pick<
    RoutedAiChatDependencies,
    "loadModel" | "generateText" | "generateWithAiCore"
  >,
): Promise<string> {
  if (candidate.kind === "aicore") {
    const result = await deps.generateWithAiCore({
      prompt,
      systemInstruction,
      variant: candidate.variant,
    });
    return result.text;
  }

  await deps.loadModel({
    modelPath: candidate.modelPath,
    preferredBackend: "auto",
  });
  const result = await deps.generateText({
    prompt,
    systemInstruction,
  });
  return result.text;
}

function isNetworkOrOfflineError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes("network error") ||
    msg.includes("econnrefused") ||
    msg.includes("timeout") ||
    msg.includes("failed to fetch") ||
    msg.includes("offline")
  );
}

const OFFLINE_SYSTEM_PROMPT =
  'You are a calm UK personal finance assistant running offline on the user\'s phone. You do NOT have live access to their account balances right now. Answer general UK budgeting or finance questions concisely in GBP (£) with zero emojis, and clearly note that live account figures require an internet connection. Return plain text or JSON {"reply":"..."}.';

export async function runOnDeviceChat(
  options: {
    message: string;
    history: LocalAiChatHistoryMessage[];
    preferredModel?: string;
    strictSingleModel?: boolean;
  },
  deps: RoutedAiChatDependencies,
): Promise<LocalAiChatResponse> {
  const capabilities = await deps.getCapabilities();
  const candidates = resolveTier1CandidateChain(
    capabilities,
    options.preferredModel,
    Boolean(options.strictSingleModel),
  );

  if (candidates.length === 0) {
    throw new OnDeviceUnavailableError(
      buildUnavailableOnDeviceMessage(capabilities, options.preferredModel),
      capabilities.nativeModuleAvailable ? "MODEL_NOT_INSTALLED" : "EXPO_GO",
    );
  }

  let systemPrompt = OFFLINE_SYSTEM_PROMPT;
  let offlineMode = false;
  const executedTools: LocalAiToolCall[] = [];

  try {
    const context = await deps.fetchLocalContext({
      includeDashboardSummary: true,
    });
    systemPrompt = context.systemPrompt;
  } catch (err) {
    if (!isNetworkOrOfflineError(err)) {
      throw err;
    }
    offlineMode = true;
  }

  let activeCandidate: Tier1ExecutionCandidate | null = null;
  let lastLocalError: unknown = null;
  const extraTurnNotes: string[] = [];

  for (let turn = 1; turn <= MAX_LOCAL_TURNS; turn++) {
    const prompt = formatLocalPrompt(
      options.history,
      options.message,
      extraTurnNotes,
    );

    const candidatesToTry: Tier1ExecutionCandidate[] = activeCandidate
      ? [activeCandidate]
      : candidates;
    let rawResponse: string | null = null;

    for (const candidate of candidatesToTry) {
      try {
        const text = await invokeTier1Candidate(
          candidate,
          prompt,
          systemPrompt,
          deps,
        );
        if (text && text.trim().length > 0) {
          activeCandidate = candidate;
          rawResponse = text.trim();
          break;
        }
      } catch (err) {
        lastLocalError = err;
        console.warn(
          `[LocalAi] Tier-1 candidate "${candidate.label}" failed:`,
          err instanceof Error ? err.message : err,
        );
      }
    }

    if (!rawResponse || !activeCandidate) {
      const reason =
        lastLocalError instanceof Error && lastLocalError.message.trim()
          ? lastLocalError.message.trim()
          : "Your phone's on-device AI could not generate a response right now.";
      throw new OnDeviceUnavailableError(reason, "INFERENCE_FAILED");
    }

    if (offlineMode) {
      return {
        reply: `${rawResponse}\n\n(Answered offline on your phone — reconnect to check live account balances or prepare action drafts.)`,
        draft: null,
        choices: null,
        nextSteps: null,
        providerUsed: "on_device",
        modelUsed: `${activeCandidate.label} (Offline)`,
      };
    }

    const interpreted = await deps.interpretLocalResponse({
      rawResponse,
      executedTools,
      providerUsed: "on_device",
      modelUsed: activeCandidate.label,
    });

    if (
      interpreted.status === "needs_tool_followup" &&
      interpreted.systemPrompt &&
      turn < MAX_LOCAL_TURNS
    ) {
      systemPrompt = interpreted.systemPrompt;
      if (Array.isArray(interpreted.executedTools)) {
        executedTools.push(...interpreted.executedTools);
      }
      extraTurnNotes.push(
        `Previous assistant tool request: ${rawResponse}`,
        interpreted.toolSummaryMessage ||
          "Requested live financial tools executed. Answer in GBP (£) using the updated system context.",
      );
      continue;
    }

    if (interpreted.response) {
      return {
        ...interpreted.response,
        providerUsed: interpreted.response.providerUsed || "on_device",
        modelUsed: interpreted.response.modelUsed || activeCandidate.label,
      };
    }

    return {
      reply: rawResponse,
      draft: null,
      choices: null,
      nextSteps: null,
      providerUsed: "on_device",
      modelUsed: activeCandidate.label,
    };
  }

  throw new OnDeviceUnavailableError(
    "Your phone's on-device AI needed more tool steps than allowed. Please try asking a simpler question or switch models above.",
    "INFERENCE_FAILED",
  );
}

/**
 * Unified hybrid AI chat orchestrator:
 * - Direct Phone chip (`provider === "on_device"`): strictly runs on-device without silently billing cloud APIs.
 * - Direct Mac / OpenAI / Gemini chip: routes straight to NestJS `/ai/chat`.
 * - Auto mode (`provider === "auto"`): executes contiguous client & server segments in the user's exact
 *   4-provider order (`Phone First`, `Mac First`, `OpenAI First`, `Gemini First`) while strictly honoring
 *   `Local Only — Never Call Paid Cloud`.
 */
export async function executeRoutedAiChat(
  payload: LocalAiChatRequest,
  deps: RoutedAiChatDependencies,
): Promise<LocalAiChatResponse> {
  const normalizedProvider = (payload.provider || "auto").trim().toLowerCase();

  // 1. Explicit Phone (On-Device) model chip — honest, zero silent paid cloud fallback
  if (normalizedProvider === "on_device") {
    return runOnDeviceChat(
      {
        message: payload.message,
        history: payload.history,
        preferredModel:
          payload.model && payload.model !== "default"
            ? payload.model
            : payload.aiTierModels?.on_device,
        strictSingleModel: Boolean(payload.model && payload.model !== "default"),
      },
      deps,
    );
  }

  const cleanLanOllamaUrl = payload.personalOllamaLanUrl?.trim() || null;
  const canRunDirectLan = Boolean(
    cleanLanOllamaUrl && deps.runDirectLanOllamaChat,
  );

  // 2. Direct Mac Ollama / OpenAI / Gemini chip
  if (isServerProvider(normalizedProvider)) {
    if (
      payload.aiLocalOnly &&
      (normalizedProvider === "openai" || normalizedProvider === "gemini")
    ) {
      throw new Error(
        "Local Only mode is enabled. Paid cloud providers are blocked in your Settings.",
      );
    }
    if (normalizedProvider === "ollama" && canRunDirectLan) {
      return deps.runDirectLanOllamaChat!({
        baseUrl: cleanLanOllamaUrl!,
        message: payload.message,
        history: payload.history,
        preferredModel:
          payload.model && payload.model !== "default"
            ? payload.model
            : payload.aiTierModels?.ollama,
      });
    }
    return deps.postServerChat({
      message: payload.message,
      history: payload.history,
      provider: payload.provider,
      model: payload.model,
      providerOrder: payload.providerOrder,
    });
  }

  // 3. Backwards-compatible fast path when caller passes a server-only providerOrder without Local Only or direct LAN
  const hasExplicitOrder =
    Array.isArray(payload.providerOrder) && payload.providerOrder.length > 0;
  const includesOnDevice =
    !hasExplicitOrder || payload.providerOrder!.includes("on_device");
  if (!includesOnDevice && !payload.aiLocalOnly && !canRunDirectLan) {
    return deps.postServerChat({
      message: payload.message,
      history: payload.history,
      provider: payload.provider,
      model: payload.model,
      providerOrder: payload.providerOrder,
    });
  }

  // 4. Hybrid 4-provider segment routing (Phone <-> Direct LAN / Mac -> Paid Cloud / Local Only)
  const segments = buildRoutingSegments(
    payload.providerOrder,
    Boolean(payload.aiLocalOnly),
    canRunDirectLan,
  );
  const useStrictSegments = segments.length > 1 || Boolean(payload.aiLocalOnly);
  let lastError: unknown = null;

  for (const segment of segments) {
    if (segment.kind === "client") {
      try {
        return await runOnDeviceChat(
          {
            message: payload.message,
            history: payload.history,
            preferredModel: payload.aiTierModels?.on_device,
            strictSingleModel: false,
          },
          deps,
        );
      } catch (err) {
        lastError = err;
        console.warn(
          "[HybridAiRouter] Tier-1 Phone on-device segment unavailable, continuing fallback order:",
          err instanceof Error ? err.message : err,
        );
      }
      continue;
    }

    if (segment.kind === "direct_lan" && canRunDirectLan) {
      try {
        return await deps.runDirectLanOllamaChat!({
          baseUrl: cleanLanOllamaUrl!,
          message: payload.message,
          history: payload.history,
          preferredModel: payload.aiTierModels?.ollama,
        });
      } catch (err) {
        lastError = err;
        console.warn(
          "[HybridAiRouter] Direct phone-to-LAN Ollama unavailable, continuing fallback order:",
          err instanceof Error ? err.message : err,
        );
      }
      continue;
    }

    if (segment.kind !== "server") {
      continue;
    }

    try {
      const serverPayload: {
        message: string;
        history: LocalAiChatHistoryMessage[];
        provider?: string;
        model?: string;
        providerOrder?: AiProviderTier[];
        strictProviderOrder?: boolean;
      } = {
        message: payload.message,
        history: payload.history,
        provider: "auto",
        model: payload.model || "default",
        providerOrder: segment.providers,
      };
      if (useStrictSegments) {
        serverPayload.strictProviderOrder = true;
      }
      return await deps.postServerChat(serverPayload);
    } catch (err) {
      lastError = err;
      console.warn(
        `[HybridAiRouter] Server segment (${segment.providers.join(" -> ")}) failed:`,
        err instanceof Error ? err.message : err,
      );
    }
  }

  if (payload.aiLocalOnly) {
    throw new Error(
      "Local Only mode is enabled, and neither your phone's on-device AI nor your Mac Ollama could be reached right now. Paid cloud providers were skipped. Open Settings to download a phone model, check your Mac connection, or turn off Local Only.",
    );
  }

  if (lastError instanceof Error) {
    throw lastError;
  }

  throw new Error(
    "All AI providers in your priority list are currently unavailable. Please check Settings or try again shortly.",
  );
}
