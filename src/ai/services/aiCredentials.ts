import apiClient from "../../services/core/apiClient";
import type { UserRole } from "../../services/user/user";
import type { DirectLanOllamaDiscovery } from "../utils/aiModelDiscovery";
import type {
  LocalAiChatHistoryMessage,
  LocalAiChatResponse,
  LocalAiContextRequest,
  LocalAiContextResponse,
  LocalAiInterpretRequest,
  LocalAiInterpretResponse,
  LocalAiToolCall,
} from "./localAi";

export type ByokProvider = "openai" | "gemini" | "ollama";
export type OllamaConnectionMode = "direct_lan" | "backend_https";

export interface CloudCredentialView {
  configured: boolean;
  maskedPreview: string | null;
  lastTestedAt: string | null;
  lastTestStatus: "ok" | "error" | null;
  lastTestMessage: string | null;
}

export interface OllamaCredentialView {
  configured: boolean;
  baseUrl: string | null;
  connectionMode: OllamaConnectionMode | null;
  lastTestedAt: string | null;
  lastTestStatus: "ok" | "error" | null;
  lastTestMessage: string | null;
}

export interface AiCredentialsStatusResponse {
  role: UserRole;
  canUseOwnerManagedAi: boolean;
  credentials: {
    openai: CloudCredentialView;
    gemini: CloudCredentialView;
    ollama: OllamaCredentialView;
  };
}

export interface UpsertAiCredentialPayload {
  provider: ByokProvider;
  apiKey?: string;
  baseUrl?: string;
}

export interface TestAiCredentialPayload {
  provider: ByokProvider;
  apiKey?: string;
  baseUrl?: string;
}

export interface TestAiCredentialResponse {
  ok: boolean;
  provider: ByokProvider;
  connectionMode?: OllamaConnectionMode;
  message: string;
  latencyMs?: number;
  modelsDetected?: number;
}

function parseIpv4(host: string): number[] | null {
  const parts = host.split(".");
  if (parts.length !== 4) return null;
  const nums = parts.map((p) => Number(p));
  if (nums.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return null;
  }
  return nums;
}

export function normalizeOllamaBaseUrl(rawUrl: string): string {
  const parsed = new URL(rawUrl.trim());
  const cleanPath = parsed.pathname
    .replace(/\/api\/(generate|chat|tags)\/?$/i, "")
    .replace(/\/+$/, "");
  return `${parsed.protocol}//${parsed.host}${cleanPath}`;
}

/**
 * Returns true strictly for safe private home-Wi-Fi LAN or loopback Ollama URLs
 * that should be contacted directly from the user's phone (never from the cloud backend).
 * Blocks cloud metadata / link-local (169.254.x.x), 0.0.0.0, and embedded credentials.
 */
export function isPrivateLanOllamaUrl(rawUrl: string): boolean {
  const trimmed = (rawUrl ?? "").trim();
  if (!trimmed) return false;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return false;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return false;
  }
  if (parsed.username || parsed.password) {
    return false;
  }

  const host = parsed.hostname.trim().toLowerCase().replace(/^\[|\]$/g, "");
  if (!host || host === "0.0.0.0" || host === "::") {
    return false;
  }

  const octets = parseIpv4(host);
  if (octets) {
    const [a, b] = octets;
    if (a === 0 || (a === 169 && b === 254)) return false;
    if (a === 127 || a === 10) return true;
    if (a === 192 && b === 168) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    return false;
  }

  return (
    host === "localhost" ||
    host === "::1" ||
    host.endsWith(".local") ||
    host.endsWith(".lan") ||
    host.endsWith(".home")
  );
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit,
  timeoutMs: number,
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...init, signal: controller.signal });
    clearTimeout(timer);
    return res;
  } catch (err) {
    clearTimeout(timer);
    throw err;
  }
}

/**
 * Tests a private home Wi-Fi Ollama URL directly from the user's phone (`GET /api/tags`)
 * without ever routing private LAN traffic through the cloud NestJS server.
 */
export async function testDirectLanOllama(
  rawUrl: string,
): Promise<TestAiCredentialResponse> {
  const startMs = Date.now();
  if (!isPrivateLanOllamaUrl(rawUrl)) {
    return {
      ok: false,
      provider: "ollama",
      message:
        "Use a private home Wi-Fi address like http://192.168.1.50:11434 for direct phone testing.",
      latencyMs: Date.now() - startMs,
    };
  }

  const baseUrl = normalizeOllamaBaseUrl(rawUrl);
  try {
    const res = await fetchWithTimeout(
      `${baseUrl}/api/tags`,
      { method: "GET" },
      3500,
    );
    const latencyMs = Date.now() - startMs;
    if (!res.ok) {
      return {
        ok: false,
        provider: "ollama",
        connectionMode: "direct_lan",
        message: `Your home Ollama server responded with HTTP ${res.status}. Check that Ollama is running.`,
        latencyMs,
      };
    }

    const json = (await res.json()) as { models?: { name?: string }[] };
    const count = Array.isArray(json?.models) ? json.models.length : 0;
    return {
      ok: true,
      provider: "ollama",
      connectionMode: "direct_lan",
      message: `Connected directly on your home Wi-Fi (${count} model${count === 1 ? "" : "s"} ready).`,
      latencyMs,
      modelsDetected: count,
    };
  } catch {
    return {
      ok: false,
      provider: "ollama",
      connectionMode: "direct_lan",
      message:
        "Could not reach your home Ollama server from this phone. Make sure both devices are on the same Wi-Fi and Ollama listens on 0.0.0.0:11434.",
      latencyMs: Date.now() - startMs,
    };
  }
}

export async function discoverDirectLanOllamaModels(
  rawUrl: string | null | undefined,
): Promise<DirectLanOllamaDiscovery> {
  if (!rawUrl || !isPrivateLanOllamaUrl(rawUrl)) {
    return { reachable: false, activeHost: null, installedModels: [] };
  }

  const baseUrl = normalizeOllamaBaseUrl(rawUrl);
  try {
    const res = await fetchWithTimeout(
      `${baseUrl}/api/tags`,
      { method: "GET" },
      3500,
    );
    if (!res.ok) {
      return { reachable: false, activeHost: null, installedModels: [] };
    }
    const json = (await res.json()) as { models?: { name?: string }[] };
    const installedModels = (json?.models ?? [])
      .map((item) => item?.name?.trim())
      .filter((name): name is string => Boolean(name));
    return {
      reachable: true,
      activeHost: baseUrl,
      installedModels,
    };
  } catch {
    return { reachable: false, activeHost: null, installedModels: [] };
  }
}

export interface DirectLanOllamaChatDeps {
  fetchLocalContext: (
    payload: LocalAiContextRequest,
  ) => Promise<LocalAiContextResponse>;
  interpretLocalResponse: (
    payload: LocalAiInterpretRequest,
  ) => Promise<LocalAiInterpretResponse>;
}

const MAX_LAN_TOOL_TURNS = 3;

async function pickLanOllamaModel(
  baseUrl: string,
  preferredModel?: string,
): Promise<string> {
  const res = await fetchWithTimeout(
    `${baseUrl}/api/tags`,
    { method: "GET" },
    3500,
  );
  if (!res.ok) {
    throw new Error(
      `Your home Wi-Fi Ollama returned HTTP ${res.status}. Make sure Ollama is running.`,
    );
  }
  const json = (await res.json()) as { models?: { name?: string }[] };
  const installed = (json?.models ?? [])
    .map((item) => item?.name?.trim())
    .filter((name): name is string => Boolean(name));

  if (installed.length === 0) {
    throw new Error(
      "Your home Wi-Fi Ollama is reachable, but no models are installed yet (run `ollama pull gemma4:latest`).",
    );
  }

  const trimmedPref = preferredModel?.trim();
  if (trimmedPref && trimmedPref !== "default") {
    const exact = installed.find(
      (name) => name.toLowerCase() === trimmedPref.toLowerCase(),
    );
    if (exact) return exact;
    const prefix = installed.find((name) =>
      name.toLowerCase().startsWith(trimmedPref.toLowerCase()),
    );
    if (prefix) return prefix;
  }

  const gemmaLatest = installed.find(
    (name) => name.toLowerCase() === "gemma4:latest",
  );
  if (gemmaLatest) return gemmaLatest;

  const gemmaPreferred = installed.find((name) =>
    name.toLowerCase().startsWith("gemma4"),
  );
  return gemmaPreferred || installed[0];
}

/**
 * Executes a full multi-turn financial Copilot chat directly from the user's
 * phone to their own home LAN Ollama server (`http://192.168.x.x:11434`),
 * re-using `/ai/local/context` and `/ai/local/interpret` for 1:1 Draft Card parity.
 */
export async function runDirectLanOllamaChat(
  options: {
    baseUrl: string;
    message: string;
    history: LocalAiChatHistoryMessage[];
    preferredModel?: string;
  },
  deps: DirectLanOllamaChatDeps,
): Promise<LocalAiChatResponse> {
  if (!isPrivateLanOllamaUrl(options.baseUrl)) {
    throw new Error(
      "Personal LAN Ollama URL must be a private home Wi-Fi address.",
    );
  }

  const baseUrl = normalizeOllamaBaseUrl(options.baseUrl);
  const chosenModel = await pickLanOllamaModel(baseUrl, options.preferredModel);
  const context = await deps.fetchLocalContext({
    includeDashboardSummary: true,
  });

  let systemPrompt = context.systemPrompt;
  const executedTools: LocalAiToolCall[] = [];
  const rollingMessages: { role: string; content: string }[] = [
    ...options.history.slice(-6).map((entry) => ({
      role: entry.role === "assistant" ? "assistant" : "user",
      content: entry.content,
    })),
    { role: "user", content: options.message },
  ];

  for (let turn = 1; turn <= MAX_LAN_TOOL_TURNS; turn++) {
    const res = await fetchWithTimeout(
      `${baseUrl}/api/chat`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: chosenModel,
          stream: false,
          messages: [
            { role: "system", content: systemPrompt },
            ...rollingMessages,
          ],
        }),
      },
      120000,
    );

    if (!res.ok) {
      throw new Error(
        `Your home Wi-Fi Ollama returned HTTP ${res.status} while answering.`,
      );
    }

    const data = (await res.json()) as {
      message?: { content?: string };
      response?: string;
    };
    const rawResponse = (
      data?.message?.content ??
      data?.response ??
      ""
    ).trim();

    if (!rawResponse) {
      throw new Error("Your home Wi-Fi Ollama returned an empty response.");
    }

    const interpreted = await deps.interpretLocalResponse({
      rawResponse,
      executedTools,
      providerUsed: "ollama",
      modelUsed: `${chosenModel} (Your Wi-Fi)`,
    });

    if (
      interpreted.status === "needs_tool_followup" &&
      interpreted.systemPrompt &&
      turn < MAX_LAN_TOOL_TURNS
    ) {
      systemPrompt = interpreted.systemPrompt;
      if (Array.isArray(interpreted.executedTools)) {
        executedTools.push(...interpreted.executedTools);
      }
      rollingMessages.push(
        { role: "assistant", content: rawResponse },
        {
          role: "user",
          content:
            interpreted.toolSummaryMessage ||
            "Requested live financial tools executed. Answer clearly in GBP (£) using the updated context.",
        },
      );
      continue;
    }

    if (interpreted.response) {
      return {
        ...interpreted.response,
        providerUsed: interpreted.response.providerUsed || "ollama",
        modelUsed:
          interpreted.response.modelUsed || `${chosenModel} (Your Wi-Fi)`,
      };
    }

    return {
      reply: rawResponse,
      draft: null,
      choices: null,
      nextSteps: null,
      providerUsed: "ollama",
      modelUsed: `${chosenModel} (Your Wi-Fi)`,
    };
  }

  throw new Error(
    "Your home Wi-Fi Ollama needed too many tool steps. Try a shorter question.",
  );
}

export const AiCredentialsService = {
  getStatus: async (): Promise<AiCredentialsStatusResponse> => {
    return apiClient.get("/ai/credentials");
  },
  saveCredential: async (
    payload: UpsertAiCredentialPayload,
  ): Promise<AiCredentialsStatusResponse> => {
    return apiClient.put("/ai/credentials", payload);
  },
  testCredential: async (
    payload: TestAiCredentialPayload,
  ): Promise<TestAiCredentialResponse> => {
    return apiClient.post("/ai/credentials/test", payload);
  },
  removeCredential: async (
    provider: ByokProvider,
  ): Promise<AiCredentialsStatusResponse> => {
    return apiClient.delete(`/ai/credentials/${provider}`);
  },
};
