import * as fs from "fs";
import * as path from "path";
import type { LocalAiDeviceCapabilities } from "../ai/services/localAiModule";
import {
  OnDeviceUnavailableError,
  buildOnDeviceModelOptions,
  buildRoutingSegments,
  executeRoutedAiChat,
  resolveTier1CandidateChain,
  runOnDeviceChat,
  type RoutedAiChatDependencies,
} from "../services/localAi";

const PIXEL_11_CAPS: LocalAiDeviceCapabilities = {
  platform: "android",
  nativeModuleAvailable: true,
  runtimeEnvironment: "android_native",
  deviceModel: "Google Pixel 11",
  androidApiLevel: 36,
  totalRamGb: 11.6,
  availableRamGb: 6.2,
  recommendedModel: "gemma-4-e4b",
  aicoreAvailable: true,
  aicoreStatus: "available",
  aicoreModels: [
    {
      id: "aicore:full",
      variant: "full",
      label: "Gemini Nano 4 Full [TPU]",
      description: "Built-in multimodal Gemma 4 E4B on Tensor TPU.",
      status: "available",
      available: true,
      baseModelName: "gemini-nano-4-full",
    },
    {
      id: "aicore:fast",
      variant: "fast",
      label: "Gemini Nano 4 Fast [TPU]",
      description: "Built-in fast Gemma 4 E2B on Tensor TPU.",
      status: "available",
      available: true,
      baseModelName: "gemini-nano-4-fast",
    },
  ],
  modelsDirectory: "/data/user/0/app/files/cadence-models",
  installedLocalModels: [
    {
      id: "gemma-4-E2B-it.litertlm",
      fileName: "gemma-4-E2B-it.litertlm",
      filePath: "/data/user/0/app/files/cadence-models/gemma-4-E2B-it.litertlm",
      sizeBytes: 2_600_000_000,
      format: "litertlm",
      inferredModelKey: "gemma-4-e2b",
      modifiedAt: "2026-12-09T10:00:00.000Z",
    },
    {
      id: "gemma-4-E4B-it.litertlm",
      fileName: "gemma-4-E4B-it.litertlm",
      filePath: "/data/user/0/app/files/cadence-models/gemma-4-E4B-it.litertlm",
      sizeBytes: 3_700_000_000,
      format: "litertlm",
      inferredModelKey: "gemma-4-e4b",
      modifiedAt: "2026-12-09T10:00:00.000Z",
    },
  ],
  loadedModelPath: null,
  activeBackend: null,
};

const PIXEL_9A_CAPS: LocalAiDeviceCapabilities = {
  platform: "android",
  nativeModuleAvailable: true,
  runtimeEnvironment: "android_native",
  deviceModel: "Google Pixel 9a",
  androidApiLevel: 35,
  totalRamGb: 7.7,
  availableRamGb: 3.1,
  recommendedModel: "gemma-4-e2b",
  aicoreAvailable: false,
  aicoreStatus: "unavailable",
  aicoreModels: [],
  modelsDirectory: "/data/user/0/app/files/cadence-models",
  installedLocalModels: [
    {
      id: "gemma-4-E2B-it.litertlm",
      fileName: "gemma-4-E2B-it.litertlm",
      filePath: "/data/user/0/app/files/cadence-models/gemma-4-E2B-it.litertlm",
      sizeBytes: 2_600_000_000,
      format: "litertlm",
      inferredModelKey: "gemma-4-e2b",
      modifiedAt: "2026-12-09T10:00:00.000Z",
    },
  ],
  loadedModelPath: null,
  activeBackend: null,
};

const EXPO_GO_CAPS: LocalAiDeviceCapabilities = {
  platform: "android",
  nativeModuleAvailable: false,
  runtimeEnvironment: "expo_go_or_unsupported",
  deviceModel: "Android Emulator",
  androidApiLevel: 35,
  totalRamGb: 0,
  availableRamGb: 0,
  recommendedModel: "gemma-4-e2b",
  aicoreAvailable: false,
  aicoreStatus: "unavailable",
  aicoreModels: [],
  modelsDirectory: null,
  installedLocalModels: [],
  loadedModelPath: null,
  activeBackend: null,
};

function createDeps(
  caps: LocalAiDeviceCapabilities,
  overrides: Partial<RoutedAiChatDependencies> = {},
): RoutedAiChatDependencies {
  return {
    getCapabilities: jest.fn().mockResolvedValue(caps),
    loadModel: jest.fn().mockResolvedValue({
      loaded: true,
      reused: false,
      modelPath: "/mock/model.litertlm",
      backendUsed: "gpu",
      visionEnabled: false,
      loadTimeMs: 42,
    }),
    generateText: jest.fn().mockResolvedValue({
      text: '{"reply":"Your Safe to Spend today is £420.50."}',
      provider: "litert_lm",
      backendUsed: "gpu",
      modelPath: "/mock/model.litertlm",
      durationMs: 180,
    }),
    generateWithAiCore: jest.fn().mockResolvedValue({
      text: '{"reply":"Answered on built-in Pixel TPU: £420.50."}',
      provider: "aicore",
      backendUsed: "aicore:full",
      modelPath: null,
      durationMs: 95,
    }),
    fetchLocalContext: jest.fn().mockResolvedValue({
      systemPrompt: "SYSTEM CONTEXT WITH UUIDS",
      loadedTools: ["get_dashboard_summary"],
      localOnly: false,
      aiProviderOrder: ["on_device", "ollama", "openai", "gemini"],
      aiTierModels: {},
    }),
    interpretLocalResponse: jest.fn().mockResolvedValue({
      status: "final",
      executedTools: [],
      response: {
        reply: "Your Safe to Spend today is £420.50.",
        draft: null,
        choices: null,
        nextSteps: null,
        providerUsed: "on_device",
        modelUsed: "Gemma 4 E4B (Phone)",
      },
    }),
    postServerChat: jest.fn().mockResolvedValue({
      reply: "Server reply in GBP.",
      providerUsed: "ollama",
      modelUsed: "gemma4:latest",
    }),
    ...overrides,
  };
}

describe("Phase 13, Milestone 13.3 — Tier-1 On-Device Inference & Two-Layer Free Local Fallback", () => {
  it("splits 4-provider orders into true contiguous client/server segments and enforces Local Only", () => {
    expect(
      buildRoutingSegments(["on_device", "ollama", "openai", "gemini"], false),
    ).toEqual([
      { kind: "client" },
      { kind: "server", providers: ["ollama", "openai", "gemini"] },
    ]);

    // Mac First: Mac -> Phone -> Paid Cloud (two free local layers before paid cloud)
    expect(
      buildRoutingSegments(["ollama", "on_device", "openai", "gemini"], false),
    ).toEqual([
      { kind: "server", providers: ["ollama"] },
      { kind: "client" },
      { kind: "server", providers: ["openai", "gemini"] },
    ]);

    // Mac First + Local Only: drops OpenAI & Gemini completely
    expect(
      buildRoutingSegments(["ollama", "on_device", "openai", "gemini"], true),
    ).toEqual([{ kind: "server", providers: ["ollama"] }, { kind: "client" }]);

    // OpenAI First + Local Only: skips paid cloud, runs Mac -> Phone
    expect(
      buildRoutingSegments(["openai", "gemini", "ollama", "on_device"], true),
    ).toEqual([{ kind: "server", providers: ["ollama"] }, { kind: "client" }]);
  });

  it("builds RAM-aware Tier-1 fallback order on Pixel 11 (E4B -> E2B -> AICore) vs Pixel 9a (E2B only, no AICore)", () => {
    const pixel11Order = resolveTier1CandidateChain(PIXEL_11_CAPS);
    expect(pixel11Order.map((c) => c.id)).toEqual([
      "litert:gemma-4-E4B-it.litertlm",
      "litert:gemma-4-E2B-it.litertlm",
      "aicore:full",
      "aicore:fast",
    ]);

    // User tier preference (`aicore:full`) moves Pixel TPU to #1 ahead of LiteRT-LM
    const pixel11TpuFirst = resolveTier1CandidateChain(
      PIXEL_11_CAPS,
      "aicore:full",
    );
    expect(pixel11TpuFirst[0].id).toBe("aicore:full");

    // Monica's Pixel 9a skips unavailable AICore cleanly
    const pixel9aOrder = resolveTier1CandidateChain(PIXEL_9A_CAPS);
    expect(pixel9aOrder.map((c) => c.id)).toEqual([
      "litert:gemma-4-E2B-it.litertlm",
    ]);

    // Expo Go has zero runnable native candidates
    expect(resolveTier1CandidateChain(EXPO_GO_CAPS)).toEqual([]);
  });

  it("executes multi-turn read-tool follow-up loop and intercepts mutation drafts strictly on-device with zero cloud calls", async () => {
    const deps = createDeps(PIXEL_11_CAPS, {
      generateText: jest
        .fn()
        .mockResolvedValueOnce({
          text: '{"reply":"Checking debts.","actions":[{"type":"get_debts","parameters":{"view":"personal"}}]}',
          provider: "litert_lm",
          backendUsed: "gpu",
          modelPath: "/mock/e4b.litertlm",
          durationMs: 120,
        })
        .mockResolvedValueOnce({
          text: '{"reply":"Prepared your £25.00 debt payment draft.","actions":[{"type":"record_debt_payment","parameters":{"id":"debt-1","total_amount":25}}]}',
          provider: "litert_lm",
          backendUsed: "gpu",
          modelPath: "/mock/e4b.litertlm",
          durationMs: 130,
        }),
      interpretLocalResponse: jest
        .fn()
        .mockResolvedValueOnce({
          status: "needs_tool_followup",
          executedTools: [{ type: "get_debts", parameters: { view: "personal" } }],
          systemPrompt: "REFRESHED CONTEXT WITH DEBTS",
          toolSummaryMessage: "Debts loaded.",
        })
        .mockResolvedValueOnce({
          status: "final",
          executedTools: [],
          response: {
            reply: "Prepared your £25.00 debt payment draft.",
            draft: {
              actionType: "record_debt_payment",
              needsConfirmation: true,
              payload: { id: "debt-1", total_amount: 25 },
            },
            providerUsed: "on_device",
            modelUsed: "Gemma 4 E4B (Phone)",
          },
        }),
    });

    const result = await runOnDeviceChat(
      { message: "Pay £25 toward my Barclaycard", history: [] },
      deps,
    );

    expect(deps.fetchLocalContext).toHaveBeenCalledTimes(1);
    expect(deps.generateText).toHaveBeenCalledTimes(2);
    expect(deps.interpretLocalResponse).toHaveBeenCalledTimes(2);
    expect(deps.postServerChat).not.toHaveBeenCalled();
    expect(result.providerUsed).toBe("on_device");
    expect(result.draft?.actionType).toBe("record_debt_payment");
    expect(result.draft?.needsConfirmation).toBe(true);
  });

  it("falls back inside Tier-1 from failing LiteRT-LM E4B -> E2B -> Pixel 11 Built-in AICore TPU before touching server", async () => {
    const deps = createDeps(PIXEL_11_CAPS, {
      loadModel: jest.fn().mockRejectedValue(new Error("Out of memory")),
      interpretLocalResponse: jest.fn().mockResolvedValue({
        status: "final",
        executedTools: [],
        response: {
          reply: "Answered on built-in Pixel TPU: £420.50.",
          draft: null,
          providerUsed: "on_device",
          modelUsed: "Gemini Nano 4 Full [TPU]",
        },
      }),
    });

    const result = await executeRoutedAiChat(
      {
        message: "What is my Safe to Spend today?",
        history: [],
        provider: "auto",
        model: "default",
        providerOrder: ["on_device", "ollama", "openai", "gemini"],
      },
      deps,
    );

    expect(deps.loadModel).toHaveBeenCalledTimes(2); // E4B then E2B
    expect(deps.generateWithAiCore).toHaveBeenCalledWith(
      expect.objectContaining({ variant: "full" }),
    );
    expect(deps.postServerChat).not.toHaveBeenCalled();
    expect(result.modelUsed).toBe("Gemini Nano 4 Full [TPU]");
  });

  it("enforces Mac First two-layer local fallback (Mac Ollama -> Phone On-Device -> Paid Cloud) using strictProviderOrder", async () => {
    const deps = createDeps(PIXEL_9A_CAPS, {
      postServerChat: jest
        .fn()
        .mockRejectedValueOnce(new Error("Mac Ollama offline")),
      interpretLocalResponse: jest.fn().mockResolvedValue({
        status: "final",
        executedTools: [],
        response: {
          reply: "Handled privately on your Pixel 9a!",
          draft: null,
          providerUsed: "on_device",
          modelUsed: "Gemma 4 E2B (Phone)",
        },
      }),
    });

    const result = await executeRoutedAiChat(
      {
        message: "How much is in my HSBC account?",
        history: [],
        provider: "auto",
        model: "default",
        providerOrder: ["ollama", "on_device", "openai", "gemini"],
        aiLocalOnly: false,
      },
      deps,
    );

    // Segment 1 strictly probed Mac Ollama ONLY (did NOT jump to OpenAI!)
    expect(deps.postServerChat).toHaveBeenCalledTimes(1);
    expect(deps.postServerChat).toHaveBeenCalledWith(
      expect.objectContaining({
        providerOrder: ["ollama"],
        strictProviderOrder: true,
      }),
    );
    // Segment 2 succeeded on Phone On-Device — zero paid cloud calls!
    expect(result.providerUsed).toBe("on_device");
    expect(result.modelUsed).toBe("Gemma 4 E2B (Phone)");
  });

  it("blocks paid cloud completely when Local Only is ON (both Auto fallback and direct OpenAI chip)", async () => {
    const deps = createDeps(EXPO_GO_CAPS, {
      postServerChat: jest
        .fn()
        .mockRejectedValue(new Error("Mac Ollama unreachable")),
    });

    // Auto Phone First + Local Only: tries Phone (fails Expo Go) -> Mac Ollama ONLY (fails) -> stops honestly
    await expect(
      executeRoutedAiChat(
        {
          message: "Show my spending",
          history: [],
          provider: "auto",
          model: "default",
          providerOrder: ["on_device", "ollama", "openai", "gemini"],
          aiLocalOnly: true,
        },
        deps,
      ),
    ).rejects.toThrow(/Local Only mode is enabled/);

    expect(deps.postServerChat).toHaveBeenCalledTimes(1);
    expect(deps.postServerChat).toHaveBeenCalledWith(
      expect.objectContaining({
        providerOrder: ["ollama"],
        strictProviderOrder: true,
      }),
    );

    // Direct paid cloud chip blocked immediately without calling backend
    const cloudDeps = createDeps(EXPO_GO_CAPS);
    await expect(
      executeRoutedAiChat(
        {
          message: "Hi",
          history: [],
          provider: "openai",
          model: "gpt-5.4-mini",
          aiLocalOnly: true,
        },
        cloudDeps,
      ),
    ).rejects.toThrow(/Local Only mode is enabled/);
    expect(cloudDeps.postServerChat).not.toHaveBeenCalled();
  });

  it("keeps explicit Phone model chip honest in Expo Go with zero silent cloud fallback", async () => {
    const deps = createDeps(EXPO_GO_CAPS);

    await expect(
      executeRoutedAiChat(
        {
          message: "Check my Safe to Spend",
          history: [],
          provider: "on_device",
          model: "gemma-4-e2b",
        },
        deps,
      ),
    ).rejects.toThrow(OnDeviceUnavailableError);

    expect(deps.postServerChat).not.toHaveBeenCalled();
  });

  it("hardware-gates ModelSelectorBar Phone chips (shows AICore TPU on Pixel 11, hides on Pixel 9a & Expo Go)", () => {
    const pixel11Chips = buildOnDeviceModelOptions(PIXEL_11_CAPS);
    expect(pixel11Chips.some((c) => c.model === "aicore:full")).toBe(true);
    expect(pixel11Chips.some((c) => c.model === "aicore:fast")).toBe(true);
    expect(pixel11Chips.find((c) => c.model === "gemma-4-e4b")?.available).toBe(
      true,
    );

    const pixel9aChips = buildOnDeviceModelOptions(PIXEL_9A_CAPS);
    expect(pixel9aChips.some((c) => c.model.startsWith("aicore"))).toBe(false);
    expect(pixel9aChips[0].model).toBe("gemma-4-e2b");
    expect(pixel9aChips[0].available).toBe(true);
    expect(pixel9aChips[1].available).toBe(false);

    const expoGoChips = buildOnDeviceModelOptions(EXPO_GO_CAPS);
    expect(expoGoChips.some((c) => c.model.startsWith("aicore"))).toBe(false);
    expect(expoGoChips.every((c) => c.available === false)).toBe(true);
  });

  it("keeps AiChatThread & ModelSelectorBar strictly <500 lines and emoji-free", () => {
    const emojiRe = /\p{Extended_Pictographic}/u;
    const files = [
      path.resolve(__dirname, "..", "ai", "services", "localAi.ts"),
      path.resolve(__dirname, "..", "ai", "services", "aiChat.ts"),
      path.resolve(__dirname, "..", "ai", "components", "AiChatThread.tsx"),
      path.resolve(__dirname, "..", "ai", "components", "ModelSelectorBar.tsx"),
    ];

    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      expect(emojiRe.test(content)).toBe(false);
      if (file.endsWith(".tsx")) {
        expect(content.split(/\r?\n/).length).toBeLessThan(500);
      }
    }
  });
});
