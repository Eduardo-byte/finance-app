import * as fs from "fs";
import * as path from "path";
import { requireOptionalNativeModule } from "expo-modules-core";
import {
  CURATED_ON_DEVICE_MODELS,
  LOCAL_AI_MODELS_SUBDIR,
  LocalAiModuleService,
  LocalAiUnavailableError,
  PIXEL_11_RECOMMENDED_RAM_THRESHOLD_GB,
  buildTier1OnDeviceFallbackOrder,
  describeOnDeviceRuntimeStatus,
  formatAndroidDeviceName,
  formatDetectedDeviceHeadline,
  inferLocalModelKeyFromFileName,
  isBuiltInGeminiNanoSupported,
  resolveRecommendedOnDeviceModel,
  type LocalAiDeviceCapabilities,
} from "../ai/services/localAiModule";

jest.mock("expo-modules-core", () => ({
  requireOptionalNativeModule: jest.fn(),
}));

const mockedRequireOptionalNativeModule =
  requireOptionalNativeModule as jest.Mock;

describe("Phase 13, Milestone 13.1 — Expo Native Local AI Module (modules/expo-local-ai)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockedRequireOptionalNativeModule.mockReturnValue(null);
  });

  it("recommends Gemma 4 E4B for 12+ GB RAM devices (Pixel 11) and E2B for 8 GB devices (Pixel 9a)", () => {
    expect(PIXEL_11_RECOMMENDED_RAM_THRESHOLD_GB).toBe(11);
    expect(resolveRecommendedOnDeviceModel(12)).toBe("gemma-4-e4b");
    expect(resolveRecommendedOnDeviceModel(11.35)).toBe("gemma-4-e4b");
    expect(resolveRecommendedOnDeviceModel(11)).toBe("gemma-4-e4b");

    expect(resolveRecommendedOnDeviceModel(8)).toBe("gemma-4-e2b");
    expect(resolveRecommendedOnDeviceModel(7.62)).toBe("gemma-4-e2b");
    expect(resolveRecommendedOnDeviceModel(0)).toBe("gemma-4-e2b");
    expect(resolveRecommendedOnDeviceModel(null)).toBe("gemma-4-e2b");
    expect(resolveRecommendedOnDeviceModel(undefined)).toBe("gemma-4-e2b");
    expect(resolveRecommendedOnDeviceModel(Number.NaN)).toBe("gemma-4-e2b");
  });

  it("infers canonical model keys from downloaded .litertlm and .task filenames", () => {
    expect(
      inferLocalModelKeyFromFileName("gemma-4-E4B-it-int4.litertlm"),
    ).toBe("gemma-4-e4b");
    expect(inferLocalModelKeyFromFileName("gemma-4-e2b-it.litertlm")).toBe(
      "gemma-4-e2b",
    );
    expect(inferLocalModelKeyFromFileName("custom-finance-model.task")).toBe(
      "custom",
    );
  });

  it("builds RAM-aware Tier-1 fallback chains for Pixel 11 (with AICore) and Pixel 9a (without AICore)", () => {
    expect(
      buildTier1OnDeviceFallbackOrder({
        recommendedModel: "gemma-4-e4b",
        aicoreAvailable: true,
      }),
    ).toEqual(["gemma-4-e4b", "gemma-4-e2b", "aicore"]);

    expect(
      buildTier1OnDeviceFallbackOrder({
        recommendedModel: "gemma-4-e4b",
        aicoreAvailable: false,
      }),
    ).toEqual(["gemma-4-e4b", "gemma-4-e2b"]);

    expect(
      buildTier1OnDeviceFallbackOrder({
        recommendedModel: "gemma-4-e2b",
        aicoreAvailable: false,
      }),
    ).toEqual(["gemma-4-e2b", "gemma-4-e4b"]);
  });

  it("falls back safely in Expo Go, iOS, Web, and Jest when native module is absent", async () => {
    expect(LocalAiModuleService.isNativeAvailable()).toBe(false);

    const capabilities = await LocalAiModuleService.getCapabilities();
    expect(capabilities.nativeModuleAvailable).toBe(false);
    expect(capabilities.runtimeEnvironment).toBe("expo_go_or_unsupported");
    expect(capabilities.recommendedModel).toBe("gemma-4-e2b");
    expect(capabilities.aicoreAvailable).toBe(false);
    expect(capabilities.aicoreStatus).toBe("unavailable");
    expect(capabilities.installedLocalModels).toEqual([]);
    expect(capabilities.modelsDirectory).toBeNull();

    expect(await LocalAiModuleService.listInstalledModels()).toEqual([]);
    expect(await LocalAiModuleService.getModelsDirectory()).toBeNull();
    expect(await LocalAiModuleService.unloadModel()).toBe(false);

    await expect(
      LocalAiModuleService.loadModel({ modelPath: "/tmp/model.litertlm" }),
    ).rejects.toBeInstanceOf(LocalAiUnavailableError);
    await expect(
      LocalAiModuleService.generateText({ prompt: "Hello" }),
    ).rejects.toBeInstanceOf(LocalAiUnavailableError);
    await expect(
      LocalAiModuleService.generateWithImage({
        prompt: "Scan receipt",
        imagePath: "/tmp/receipt.jpg",
      }),
    ).rejects.toBeInstanceOf(LocalAiUnavailableError);
    await expect(
      LocalAiModuleService.generateWithAiCore({ prompt: "Hello" }),
    ).rejects.toBeInstanceOf(LocalAiUnavailableError);
    await expect(
      LocalAiModuleService.deleteModel("gemma-4-e2b.litertlm"),
    ).rejects.toBeInstanceOf(LocalAiUnavailableError);

    expect(describeOnDeviceRuntimeStatus(capabilities)).toContain(
      "Android app build",
    );
  });

  it("delegates cleanly to the native Android module when present (Pixel 11 & Pixel 9a contracts)", async () => {
    const pixel11Capabilities: LocalAiDeviceCapabilities = {
      platform: "android",
      nativeModuleAvailable: true,
      runtimeEnvironment: "android_native",
      deviceModel: "Google Pixel 11",
      androidApiLevel: 36,
      totalRamGb: 11.48,
      availableRamGb: 6.2,
      recommendedModel: "gemma-4-e4b",
      aicoreAvailable: true,
      aicoreStatus: "available",
      aicoreModels: [
        {
          id: "aicore:full",
          variant: "full",
          label: "Gemini Nano 4 Full [TPU]",
          description: "Multimodal Gemma 4 E4B on TPU.",
          status: "available",
          available: true,
          baseModelName: "gemini-nano-4-full",
        },
        {
          id: "aicore:fast",
          variant: "fast",
          label: "Gemini Nano 4 Fast [TPU]",
          description: "Fast Gemma 4 E2B on TPU.",
          status: "available",
          available: true,
          baseModelName: "gemini-nano-4-fast",
        },
      ],
      modelsDirectory: "/data/user/0/com.edbrito.financeapp/files/cadence-models",
      installedLocalModels: [
        {
          id: "gemma-4-e4b-it.litertlm",
          fileName: "gemma-4-e4b-it.litertlm",
          filePath:
            "/data/user/0/com.edbrito.financeapp/files/cadence-models/gemma-4-e4b-it.litertlm",
          sizeBytes: 3910000000,
          format: "litertlm",
          inferredModelKey: "gemma-4-e4b",
          modifiedAt: "2026-12-09T09:00:00.000Z",
        },
      ],
      loadedModelPath: null,
      activeBackend: null,
    };

    const nativeMock = {
      getDeviceCapabilitiesAsync: jest
        .fn()
        .mockResolvedValue(pixel11Capabilities),
      listInstalledModelsAsync: jest
        .fn()
        .mockResolvedValue(pixel11Capabilities.installedLocalModels),
      getModelsDirectoryAsync: jest
        .fn()
        .mockResolvedValue(pixel11Capabilities.modelsDirectory),
      loadModelAsync: jest.fn().mockResolvedValue({
        loaded: true,
        reused: false,
        modelPath: pixel11Capabilities.installedLocalModels[0].filePath,
        backendUsed: "gpu",
        visionEnabled: true,
        loadTimeMs: 1420,
      }),
      generateTextAsync: jest.fn().mockResolvedValue({
        text: "Your safe-to-spend balance is £373.27.",
        provider: "litert_lm",
        backendUsed: "gpu",
        modelPath: pixel11Capabilities.installedLocalModels[0].filePath,
        durationMs: 380,
      }),
      generateWithImageAsync: jest.fn().mockResolvedValue({
        text: '{"merchant":"Tesco","total":42.5}',
        provider: "litert_lm",
        backendUsed: "gpu",
        modelPath: pixel11Capabilities.installedLocalModels[0].filePath,
        durationMs: 620,
      }),
      generateWithAiCoreAsync: jest.fn().mockResolvedValue({
        text: "Short summary from AICore.",
        provider: "aicore",
        backendUsed: "aicore:full",
        modelPath: null,
        durationMs: 190,
      }),
      generateWithAiCoreImageAsync: jest.fn().mockResolvedValue({
        text: '{"merchant":"Sainsburys","total":18.4}',
        provider: "aicore",
        backendUsed: "aicore:full",
        modelPath: null,
        durationMs: 260,
      }),
      unloadModelAsync: jest.fn().mockResolvedValue(true),
      deleteModelAsync: jest.fn().mockResolvedValue(true),
    };

    mockedRequireOptionalNativeModule.mockReturnValue(nativeMock);

    expect(LocalAiModuleService.isNativeAvailable()).toBe(true);
    const caps = await LocalAiModuleService.getCapabilities();
    expect(caps.deviceModel).toBe("Google Pixel 11");
    expect(caps.recommendedModel).toBe("gemma-4-e4b");
    expect(caps.aicoreAvailable).toBe(true);
    expect(describeOnDeviceRuntimeStatus(caps)).toContain(
      "1 local model ready",
    );

    const loaded = await LocalAiModuleService.loadModel({
      modelPath: pixel11Capabilities.installedLocalModels[0].filePath,
      preferredBackend: "auto",
      enableVision: true,
    });
    expect(loaded.loaded).toBe(true);
    expect(loaded.backendUsed).toBe("gpu");

    const textReply = await LocalAiModuleService.generateText({
      prompt: "How much is safe to spend?",
      systemInstruction: "Be concise.",
    });
    expect(textReply.provider).toBe("litert_lm");
    expect(textReply.text).toContain("£373.27");

    const visionReply = await LocalAiModuleService.generateWithImage({
      prompt: "Extract receipt JSON",
      imagePath: "file:///tmp/receipt.jpg",
    });
    expect(visionReply.text).toContain("Tesco");

    const aiCoreReply = await LocalAiModuleService.generateWithAiCore({
      prompt: "Summarize spending",
      variant: "full",
    });
    expect(aiCoreReply.provider).toBe("aicore");

    const aiCoreImageReply = await LocalAiModuleService.generateWithAiCoreImage(
      {
        prompt: "Extract receipt JSON",
        imagePath: "file:///tmp/receipt.jpg",
        variant: "full",
      },
    );
    expect(aiCoreImageReply.text).toContain("Sainsburys");

    expect(isBuiltInGeminiNanoSupported(caps)).toBe(true);
    expect(
      isBuiltInGeminiNanoSupported({
        aicoreAvailable: false,
        aicoreStatus: "unavailable",
        aicoreModels: [],
      }),
    ).toBe(false);

    expect(formatAndroidDeviceName("Google", "Pixel 11")).toBe(
      "Google Pixel 11",
    );
    expect(formatAndroidDeviceName("Google", "Google Pixel 9a")).toBe(
      "Google Pixel 9a",
    );
    expect(formatAndroidDeviceName("Google", "sdk_gphone16k_arm64")).toBe(
      "Android Emulator",
    );
    expect(formatDetectedDeviceHeadline(caps)).toBe(
      "Google Pixel 11 · 11.5 GB RAM",
    );
    expect(
      formatDetectedDeviceHeadline({
        deviceModel: "Google Pixel 9a",
        totalRamGb: 0,
        nativeModuleAvailable: false,
      }),
    ).toBe("Google Pixel 9a · Expo Go Preview");

    expect(await LocalAiModuleService.unloadModel()).toBe(true);
    expect(
      await LocalAiModuleService.deleteModel("gemma-4-e4b-it.litertlm"),
    ).toBe(true);
  });

  it("verifies native Kotlin module files, Gradle dependencies, app plugin, and zero emojis", () => {
    const projectRoot = path.resolve(__dirname, "..", "..");
    const moduleRoot = path.join(projectRoot, "modules", "expo-local-ai");
    const kotlinDir = path.join(
      moduleRoot,
      "android",
      "src",
      "main",
      "java",
      "expo",
      "modules",
      "localai",
    );

    const expoModuleConfig = JSON.parse(
      fs.readFileSync(path.join(moduleRoot, "expo-module.config.json"), "utf8"),
    );
    expect(expoModuleConfig.platforms).toEqual(["android"]);
    expect(expoModuleConfig.android.modules).toContain(
      "expo.modules.localai.ExpoLocalAiModule",
    );

    const gradleSource = fs.readFileSync(
      path.join(moduleRoot, "android", "build.gradle"),
      "utf8",
    );
    expect(gradleSource).toContain("expo-module-gradle-plugin");
    expect(gradleSource).toContain("com.google.ai.edge.litertlm:litertlm-android");
    expect(gradleSource).toContain("com.google.mlkit:genai-prompt");
    expect(gradleSource).toContain("minSdkVersion 26");

    const manifestSource = fs.readFileSync(
      path.join(moduleRoot, "android", "src", "main", "AndroidManifest.xml"),
      "utf8",
    );
    expect(manifestSource).toContain('android:name="libOpenCL.so"');
    expect(manifestSource).toContain('android:required="false"');

    const appJson = JSON.parse(
      fs.readFileSync(path.join(projectRoot, "app.json"), "utf8"),
    );
    expect(appJson.expo.plugins).toContain(
      "./modules/expo-local-ai/app.plugin.js",
    );

    const appPluginSource = fs.readFileSync(
      path.join(moduleRoot, "app.plugin.js"),
      "utf8",
    );
    expect(appPluginSource).toContain("android.minSdkVersion");
    expect(appPluginSource).toContain("android.kotlinVersion");
    expect(appPluginSource).toContain("2.3.0");
    expect(appPluginSource).toContain("withProjectBuildGradle");
    expect(appPluginSource).toContain("kotlin-gradle-plugin");
    expect(appPluginSource).toContain("libOpenCL.so");

    const kotlinFiles = [
      "DeviceCapabilityInspector.kt",
      "LiteRtLmRuntime.kt",
      "AiCoreBridge.kt",
      "ExpoLocalAiModule.kt",
    ];
    for (const fileName of kotlinFiles) {
      const content = fs.readFileSync(path.join(kotlinDir, fileName), "utf8");
      expect(content).toContain("package expo.modules.localai");
    }

    const moduleKt = fs.readFileSync(
      path.join(kotlinDir, "ExpoLocalAiModule.kt"),
      "utf8",
    );
    expect(moduleKt).toContain('Name("ExpoLocalAi")');
    expect(moduleKt).toContain("getDeviceCapabilitiesAsync");
    expect(moduleKt).toContain("loadModelAsync");
    expect(moduleKt).toContain("generateTextAsync");
    expect(moduleKt).toContain("generateWithImageAsync");
    expect(moduleKt).toContain("generateWithAiCoreAsync");
    expect(moduleKt).toContain("OnDestroy");

    const inspectorKt = fs.readFileSync(
      path.join(kotlinDir, "DeviceCapabilityInspector.kt"),
      "utf8",
    );
    expect(inspectorKt).toContain(LOCAL_AI_MODELS_SUBDIR);
    expect(inspectorKt).toContain("canonicalFile");

    const emojiRe = /\p{Extended_Pictographic}/u;
    for (const spec of CURATED_ON_DEVICE_MODELS) {
      expect(emojiRe.test(spec.label)).toBe(false);
      expect(emojiRe.test(spec.summary)).toBe(false);
    }

    const facadeSource = fs.readFileSync(
      path.join(projectRoot, "src", "ai", "services", "localAiModule.ts"),
      "utf8",
    );
    expect(facadeSource).not.toContain("supabase.from(");
    expect(emojiRe.test(facadeSource)).toBe(false);
  });

  it("patches react-native-gesture-handler 2.30.x RNGestureHandlerModule.kt idempotently for Kotlin 2.3.0+", () => {
    const pluginPath = path.join(
      __dirname,
      "..",
      "..",
      "modules",
      "expo-local-ai",
      "app.plugin.js",
    );
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const plugin = require(pluginPath);
    const brokenKotlin = `
      synchronized(roots) {
        return roots.firstOrNull {
          it.rootView is ReactRootView && it.rootView.rootViewTag == rootViewTag
        }
      }
    `;

    const patchedOnce = plugin.patchGestureHandlerKotlinSource(brokenKotlin);
    expect(patchedOnce).toContain(
      "it.rootView is ReactRootView && it.rootView.getRootViewTag() == rootViewTag",
    );
    expect(patchedOnce).not.toContain("it.rootView.rootViewTag");

    // Must remain idempotent across repeated prebuilds
    const patchedTwice = plugin.patchGestureHandlerKotlinSource(patchedOnce);
    expect(patchedTwice).toBe(patchedOnce);
  });
});
