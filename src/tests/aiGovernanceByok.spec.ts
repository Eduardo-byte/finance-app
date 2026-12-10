import * as fs from "fs";
import * as path from "path";
import {
  discoverDirectLanOllamaModels,
  isPrivateLanOllamaUrl,
  normalizeOllamaBaseUrl,
  runDirectLanOllamaChat,
  testDirectLanOllama,
} from "../ai/services/aiCredentials";
import {
  assembleChatModelOptions,
  mergeProviderStatusWithDirectLan,
} from "../ai/utils/aiModelDiscovery";
import { DEFAULT_MODELS } from "../ai/types/ai";
import {
  buildRoutingSegments,
  executeRoutedAiChat,
  type RoutedAiChatDependencies,
} from "../ai/services/localAi";
import type { LocalAiDeviceCapabilities } from "../ai/services/localAiModule";
import { useSettingsStore } from "../store/useSettingsStore";

const EXPO_GO_CAPS: LocalAiDeviceCapabilities = {
  platform: "android",
  nativeModuleAvailable: false,
  runtimeEnvironment: "expo_go_or_unsupported",
  deviceModel: "Google Pixel 10 Pro",
  androidApiLevel: 35,
  totalRamGb: 12,
  availableRamGb: 6,
  recommendedModel: "gemma-4-e4b",
  aicoreAvailable: false,
  aicoreStatus: "unavailable",
  aicoreModels: [],
  modelsDirectory: null,
  installedLocalModels: [],
  loadedModelPath: null,
  activeBackend: null,
};

describe("Phase 13, Milestone 13.5 — Public Multi-User AI Governance, BYOK & Direct LAN Ollama", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
    useSettingsStore.getState().resetSettings();
  });

  describe("Private LAN Ollama URL classification & SSRF safety", () => {
    it("identifies safe private LAN/localhost addresses and strips /api suffixes", () => {
      expect(isPrivateLanOllamaUrl("http://192.168.1.50:11434")).toBe(true);
      expect(isPrivateLanOllamaUrl("http://10.0.0.12:11434")).toBe(true);
      expect(isPrivateLanOllamaUrl("http://172.16.0.5:11434")).toBe(true);
      expect(isPrivateLanOllamaUrl("http://localhost:11434")).toBe(true);
      expect(isPrivateLanOllamaUrl("http://macbook.local:11434")).toBe(true);

      expect(normalizeOllamaBaseUrl("http://192.168.1.50:11434/api/chat")).toBe(
        "http://192.168.1.50:11434",
      );
    });

    it("rejects cloud metadata IPs, unspecified hosts, embedded creds, and public URLs from direct LAN mode", () => {
      expect(
        isPrivateLanOllamaUrl("http://169.254.169.254/latest/meta-data"),
      ).toBe(false);
      expect(isPrivateLanOllamaUrl("http://0.0.0.0:11434")).toBe(false);
      expect(isPrivateLanOllamaUrl("http://user:pass@192.168.1.50:11434")).toBe(
        false,
      );
      expect(isPrivateLanOllamaUrl("https://ollama.example.com")).toBe(false);
      expect(isPrivateLanOllamaUrl("not-a-url")).toBe(false);
    });
  });

  describe("Direct phone-to-LAN Ollama probe & multi-turn chat", () => {
    it("probes GET /api/tags directly on home Wi-Fi and reports detected models", async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({
          models: [{ name: "gemma4:e4b" }, { name: "gemma4:e2b" }],
        }),
      }) as unknown as typeof fetch;

      const res = await testDirectLanOllama("http://192.168.1.50:11434");
      expect(res.ok).toBe(true);
      expect(res.connectionMode).toBe("direct_lan");
      expect(res.modelsDetected).toBe(2);
      expect(res.message).toContain("2 models ready");
    });

    it("runs direct phone-to-LAN Ollama chat with /ai/local/context & /ai/local/interpret parity", async () => {
      global.fetch = jest
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => ({ models: [{ name: "gemma4:e4b" }] }),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => ({
            message: {
              content: '{"reply":"Your Safe to Spend today is £42.50."}',
            },
          }),
        }) as unknown as typeof fetch;

      const fetchLocalContext = jest.fn().mockResolvedValue({
        systemPrompt: "SYSTEM GBP CONTEXT",
        loadedTools: ["get_dashboard_summary"],
        localOnly: false,
        aiProviderOrder: ["on_device", "ollama", "openai", "gemini"],
        aiTierModels: {},
      });
      const interpretLocalResponse = jest.fn().mockResolvedValue({
        status: "final",
        executedTools: [],
        response: {
          reply: "Your Safe to Spend today is £42.50.",
          draft: null,
          choices: null,
          nextSteps: null,
          providerUsed: "ollama",
          modelUsed: "gemma4:e4b (Your Wi-Fi)",
        },
      });

      const res = await runDirectLanOllamaChat(
        {
          baseUrl: "http://192.168.1.50:11434",
          message: "Safe to Spend today?",
          history: [],
        },
        { fetchLocalContext, interpretLocalResponse },
      );

      expect(fetchLocalContext).toHaveBeenCalledTimes(1);
      expect(interpretLocalResponse).toHaveBeenCalledTimes(1);
      expect(res.providerUsed).toBe("ollama");
      expect(res.modelUsed).toBe("gemma4:e4b (Your Wi-Fi)");
      expect(res.reply).toContain("£42.50");
    });

    it("splits ollama into direct_lan segment in hybrid router when personalOllamaLanUrl is configured", async () => {
      const segments = buildRoutingSegments(
        ["on_device", "ollama", "openai", "gemini"],
        false,
        true,
      );
      expect(segments).toEqual([
        { kind: "client" },
        { kind: "direct_lan" },
        { kind: "server", providers: ["openai", "gemini"] },
      ]);

      const runDirectLan = jest.fn().mockResolvedValue({
        reply: "Answered from your home Wi-Fi PC.",
        providerUsed: "ollama",
        modelUsed: "gemma4:e4b (Your Wi-Fi)",
      });
      const postServerChat = jest.fn();

      const deps: RoutedAiChatDependencies = {
        getCapabilities: jest.fn().mockResolvedValue(EXPO_GO_CAPS),
        loadModel: jest.fn(),
        generateText: jest.fn(),
        generateWithAiCore: jest.fn(),
        fetchLocalContext: jest.fn(),
        interpretLocalResponse: jest.fn(),
        postServerChat,
        runDirectLanOllamaChat: runDirectLan,
      };

      const res = await executeRoutedAiChat(
        {
          message: "Check my budget",
          history: [],
          provider: "auto",
          providerOrder: ["on_device", "ollama", "openai", "gemini"],
          personalOllamaLanUrl: "http://192.168.1.50:11434",
        },
        deps,
      );

      expect(runDirectLan).toHaveBeenCalledTimes(1);
      expect(postServerChat).not.toHaveBeenCalled();
      expect(res.modelUsed).toBe("gemma4:e4b (Your Wi-Fi)");
    });

    it("prefers gemma4:latest ahead of gemma4:12b on direct LAN and merges discovered LAN models into Settings & chat bar", async () => {
      global.fetch = jest
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => ({
            models: [
              { name: "gemma4:12b" },
              { name: "gemma4:latest" },
              { name: "qwen3.5:4b" },
            ],
          }),
        })
        .mockResolvedValueOnce({
          ok: true,
          status: 200,
          json: async () => ({
            message: { content: '{"reply":"Hello from gemma4:latest"}' },
          }),
        }) as unknown as typeof fetch;

      const interpretLocalResponse = jest.fn().mockResolvedValue({
        status: "final",
        executedTools: [],
        response: {
          reply: "Hello from gemma4:latest",
          providerUsed: "ollama",
          modelUsed: "gemma4:latest (Your Wi-Fi)",
        },
      });

      const chatRes = await runDirectLanOllamaChat(
        {
          baseUrl: "http://192.168.1.50:11434",
          message: "Hi",
          history: [],
        },
        {
          fetchLocalContext: jest.fn().mockResolvedValue({
            systemPrompt: "SYS",
            loadedTools: [],
            localOnly: false,
            aiProviderOrder: ["ollama"],
            aiTierModels: {},
          }),
          interpretLocalResponse,
        },
      );
      expect(chatRes.modelUsed).toBe("gemma4:latest (Your Wi-Fi)");
      expect(interpretLocalResponse).toHaveBeenCalledWith(
        expect.objectContaining({ modelUsed: "gemma4:latest (Your Wi-Fi)" }),
      );

      global.fetch = jest.fn().mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({
          models: [{ name: "gemma4:latest" }, { name: "qwen3.5:4b" }],
        }),
      }) as unknown as typeof fetch;

      const lan = await discoverDirectLanOllamaModels(
        "http://192.168.1.50:11434",
      );
      expect(lan.reachable).toBe(true);
      expect(lan.installedModels).toEqual(["gemma4:latest", "qwen3.5:4b"]);

      const mergedStatus = mergeProviderStatusWithDirectLan(null, lan);
      expect(mergedStatus.ollama.reachable).toBe(true);
      expect(mergedStatus.ollama.defaultModel).toBe("gemma4:latest");
      expect(mergedStatus.ollama.installedModels).toEqual([
        "gemma4:latest",
        "qwen3.5:4b",
      ]);

      const mergedModels = assembleChatModelOptions({
        serverModels: DEFAULT_MODELS,
        phoneModels: [],
        lanDiscovery: lan,
      });
      const gemmaLatest = mergedModels.find((m) => m.model === "gemma4:latest");
      const qwen = mergedModels.find((m) => m.model === "qwen3.5:4b");
      expect(gemmaLatest?.available).toBe(true);
      expect(qwen?.available).toBe(true);
      expect(qwen?.discoveredDynamically).toBe(true);
    });
  });

  describe("Settings store role & LAN URL hydration", () => {
    it("hydrates userRole from profile and clears role + personalOllamaLanUrl on resetSettings", () => {
      const store = useSettingsStore.getState();
      expect(store.userRole).toBe("user");
      expect(store.personalOllamaLanUrl).toBeNull();

      store.hydrateFromProfile({ role: "super_admin", theme_mode: "light" });
      store.setPersonalOllamaLanUrl("http://192.168.1.50:11434");

      expect(useSettingsStore.getState().userRole).toBe("super_admin");
      expect(useSettingsStore.getState().personalOllamaLanUrl).toBe(
        "http://192.168.1.50:11434",
      );

      useSettingsStore.getState().resetSettings();
      expect(useSettingsStore.getState().userRole).toBe("user");
      expect(useSettingsStore.getState().personalOllamaLanUrl).toBeNull();
    });
  });

  describe("Frontend Guardrails (<500 lines, zero emojis, zero supabase.from)", () => {
    const emojiRe = /\p{Extended_Pictographic}/u;
    const filesToCheck = [
      path.resolve(__dirname, "../ai/components/AiCredentialsSettingsCard.tsx"),
      path.resolve(__dirname, "../ai/components/AiCredentialProviderRow.tsx"),
      path.resolve(__dirname, "../ai/components/AiChatThread.tsx"),
      path.resolve(__dirname, "../screens/settings/SettingsScreen.tsx"),
      path.resolve(__dirname, "../ai/services/aiCredentials.ts"),
    ];

    it("keeps all Milestone 13.5 components strictly under 500 lines with zero emojis and zero direct supabase.from calls", () => {
      for (const filePath of filesToCheck) {
        const content = fs.readFileSync(filePath, "utf8");
        const lineCount = content.split(/\r?\n/).length;
        if (filePath.endsWith(".tsx")) {
          expect(lineCount).toBeLessThan(500);
        }
        expect(emojiRe.test(content)).toBe(false);
        expect(content).not.toContain("supabase.from(");
      }
    });
  });
});
