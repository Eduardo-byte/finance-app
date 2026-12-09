import * as fs from "fs";
import * as path from "path";
import * as ImagePicker from "expo-image-picker";
import type { LocalAiDeviceCapabilities } from "../ai/services/localAiModule";
import {
  describeReceiptVisionRouting,
  normalizeReceiptMimeType,
  pickReceiptImage,
  scanReceiptHybrid,
  type PickedReceiptImage,
  type ReceiptScannerDependencies,
} from "../ai/services/receiptScanner";

jest.mock("expo-image-picker", () => ({
  requestCameraPermissionsAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));

const SAMPLE_IMAGE: PickedReceiptImage = {
  uri: "file:///tmp/tesco-receipt.png",
  base64: "iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB",
  mimeType: "image/png",
  fileName: "tesco-receipt.png",
};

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
  ],
  modelsDirectory: "/data/user/0/app/files/cadence-models",
  installedLocalModels: [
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
  overrides: Partial<ReceiptScannerDependencies> = {},
): ReceiptScannerDependencies {
  return {
    getCapabilities: jest.fn().mockResolvedValue(caps),
    loadModel: jest.fn().mockResolvedValue({
      loaded: true,
      reused: false,
      modelPath: "/mock/e4b.litertlm",
      backendUsed: "gpu",
      visionEnabled: true,
      loadTimeMs: 50,
    }),
    generateWithImage: jest.fn().mockResolvedValue({
      text: '{"merchant":"Tesco Express","amount":5.55,"date":"2026-12-09","categoryName":"Groceries"}',
      provider: "litert_lm",
      backendUsed: "gpu",
      modelPath: "/mock/e4b.litertlm",
      durationMs: 240,
    }),
    generateWithAiCoreImage: jest.fn().mockResolvedValue({
      text: '{"merchant":"Tesco Express","amount":5.55,"date":"2026-12-09","categoryName":"Groceries"}',
      provider: "aicore",
      backendUsed: "aicore:full",
      modelPath: null,
      durationMs: 110,
    }),
    postReceiptScan: jest.fn().mockResolvedValue({
      reply: "I scanned your receipt from Tesco Express for £5.55.",
      draft: {
        actionType: "create_transaction",
        amount: 5.55,
        description: "Tesco Express",
        needsConfirmation: true,
      },
      extraction: {
        merchant: "Tesco Express",
        amount: 5.55,
        date: "2026-12-09",
        categoryName: "Groceries",
        lineItemsSummary: "",
        confidence: 0.94,
      },
      providerUsed: "on_device",
      modelUsed: "Gemma 4 E4B (Phone)",
    }),
    ...overrides,
  };
}

describe("Phase 13, Milestone 13.4 — Multimodal Receipt Photo Scanner", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("normalizes image MIME types cleanly", () => {
    expect(normalizeReceiptMimeType("image/png", "x.jpg")).toBe("image/png");
    expect(normalizeReceiptMimeType("image/webp")).toBe("image/webp");
    expect(normalizeReceiptMimeType(undefined, "file:///receipt.png")).toBe(
      "image/png",
    );
    expect(normalizeReceiptMimeType(undefined, "file:///receipt.jpg")).toBe(
      "image/jpeg",
    );
  });

  it("runs Tier-1 LiteRT-LM vision strictly on-device and sends ONLY rawExtractionJson (zero image upload)", async () => {
    const deps = createDeps(PIXEL_11_CAPS);

    const result = await scanReceiptHybrid(
      SAMPLE_IMAGE,
      {
        note: "Split 50/50 with Monica",
        provider: "auto",
        providerOrder: ["on_device", "ollama", "gemini", "openai"],
      },
      deps,
    );

    expect(deps.loadModel).toHaveBeenCalledWith(
      expect.objectContaining({ enableVision: true }),
    );
    expect(deps.generateWithImage).toHaveBeenCalledTimes(1);
    expect(deps.postReceiptScan).toHaveBeenCalledWith(
      expect.objectContaining({
        rawExtractionJson: expect.stringContaining("Tesco Express"),
        providerUsed: "on_device",
        modelUsed: "Gemma 4 E4B (Phone)",
      }),
    );
    // Privacy check: raw base64 image was NEVER sent to the server
    const firstCallPayload = (deps.postReceiptScan as jest.Mock).mock.calls[0][0];
    expect(firstCallPayload.imageBase64).toBeUndefined();
    expect(result.draft.needsConfirmation).toBe(true);
  });

  it("falls back inside Tier-1 from LiteRT-LM vision -> Pixel 11 Built-in AICore ImagePart", async () => {
    const deps = createDeps(PIXEL_11_CAPS, {
      loadModel: jest.fn().mockRejectedValue(new Error("Vision OOM")),
    });

    await scanReceiptHybrid(
      SAMPLE_IMAGE,
      {
        provider: "auto",
        providerOrder: ["on_device", "ollama", "gemini", "openai"],
      },
      deps,
    );

    expect(deps.generateWithAiCoreImage).toHaveBeenCalledWith(
      expect.objectContaining({
        imagePath: SAMPLE_IMAGE.uri,
        variant: "full",
      }),
    );
    expect(deps.postReceiptScan).toHaveBeenCalledWith(
      expect.objectContaining({
        providerUsed: "on_device",
        modelUsed: "Gemini Nano 4 Full [TPU]",
      }),
    );
  });

  it("falls over from unavailable Expo Go Phone vision -> Tier-2 Mac Ollama / Tier-3 Gemini vision and respects Local Only", async () => {
    const deps = createDeps(EXPO_GO_CAPS, {
      postReceiptScan: jest.fn().mockResolvedValue({
        reply: "Scanned via local Mac Ollama.",
        draft: { actionType: "create_transaction", needsConfirmation: true },
        extraction: {
          merchant: "Tesco Express",
          amount: 5.55,
          date: "2026-12-09",
          categoryName: "Groceries",
          lineItemsSummary: "",
          confidence: 0.92,
        },
        providerUsed: "ollama",
        modelUsed: "gemma4:latest",
      }),
    });

    await scanReceiptHybrid(
      SAMPLE_IMAGE,
      {
        provider: "auto",
        providerOrder: ["on_device", "ollama", "gemini", "openai"],
        aiLocalOnly: true,
      },
      deps,
    );

    expect(deps.postReceiptScan).toHaveBeenCalledWith(
      expect.objectContaining({
        imageBase64: SAMPLE_IMAGE.base64,
        mimeType: "image/png",
        providerOrder: ["ollama"],
        strictProviderOrder: true,
      }),
    );

    // Direct paid cloud vision blocked immediately under Local Only
    await expect(
      scanReceiptHybrid(
        SAMPLE_IMAGE,
        {
          provider: "gemini",
          model: "gemini-3.8-flash",
          aiLocalOnly: true,
        },
        deps,
      ),
    ).rejects.toThrow(/Local Only mode is enabled/);
  });

  it("handles camera permission denial calmly without crashing", async () => {
    (
      ImagePicker.requestCameraPermissionsAsync as jest.Mock
    ).mockResolvedValueOnce({ granted: false });

    const res = await pickReceiptImage("camera");
    expect(res.canceled).toBe(true);
    expect(res.permissionDenied).toBe(true);
    expect(res.message).toContain("Camera access");
  });

  it("describes privacy routing accurately and registers expo-image-picker in app.json with <500 line zero-emoji TSX", () => {
    expect(
      describeReceiptVisionRouting(
        ["on_device", "ollama", "gemini", "openai"],
        false,
        PIXEL_11_CAPS,
      ),
    ).toContain("never leaves your device");

    const appJson = JSON.parse(
      fs.readFileSync(path.resolve(__dirname, "..", "..", "app.json"), "utf8"),
    );
    const hasImagePickerPlugin = (appJson.expo?.plugins ?? []).some(
      (entry: unknown) =>
        entry === "expo-image-picker" ||
        (Array.isArray(entry) && entry[0] === "expo-image-picker"),
    );
    expect(hasImagePickerPlugin).toBe(true);

    const emojiRe = /\p{Extended_Pictographic}/u;
    const files = [
      path.resolve(__dirname, "..", "ai", "services", "receiptScanner.ts"),
      path.resolve(__dirname, "..", "ai", "components", "ReceiptCaptureOptions.tsx"),
      path.resolve(__dirname, "..", "ai", "components", "ReceiptScannerModal.tsx"),
      path.resolve(__dirname, "..", "ai", "components", "AiChatThread.tsx"),
      path.resolve(
        __dirname,
        "..",
        "screens",
        "transactions",
        "TransactionsScreen.tsx",
      ),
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
