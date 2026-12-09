import {
  LocalAiUnavailableError,
  deleteModel,
  generateText,
  generateWithAiCore,
  generateWithImage,
  getDeviceCapabilities,
  getModelsDirectory,
  isNativeLocalAiModuleAvailable,
  listInstalledModels,
  loadModel,
  unloadModel,
} from "../../../modules/expo-local-ai";
import type {
  InstalledLocalModel,
  LocalAiDeviceCapabilities,
  LocalAiGenerateTextOptions,
  LocalAiGenerateWithImageOptions,
  LocalAiGenerationResult,
  LocalAiLoadModelOptions,
  LocalAiLoadModelResult,
  LocalAiModelKey,
  LocalAiRecommendedModel,
} from "../../../modules/expo-local-ai";

export type LocalAiTier1Candidate = LocalAiRecommendedModel | "aicore";

export interface CuratedOnDeviceModelSpec {
  key: LocalAiTier1Candidate;
  label: string;
  runtime: "litert_lm" | "aicore";
  approximateSizeLabel: string;
  minimumRamGb: number;
  supportsVision: boolean;
  summary: string;
}

export const LOCAL_AI_MODELS_SUBDIR = "cadence-models";

/**
 * 12 GB Android flagships (such as Pixel 11) report roughly 11.1-11.8 GB of
 * usable memory via ActivityManager.MemoryInfo.totalMem. Using 11.0 GB cleanly
 * separates 12+ GB devices from 8 GB phones like Pixel 9a (~7.4-7.9 GB).
 */
export const PIXEL_11_RECOMMENDED_RAM_THRESHOLD_GB = 11;

export const CURATED_ON_DEVICE_MODELS: CuratedOnDeviceModelSpec[] = [
  {
    key: "gemma-4-e4b",
    label: "Gemma 4 E4B (Phone)",
    runtime: "litert_lm",
    approximateSizeLabel: "~3.7 GB",
    minimumRamGb: 11,
    supportsVision: true,
    summary:
      "Best on-device quality and receipt reading for phones with 12 GB RAM or more.",
  },
  {
    key: "gemma-4-e2b",
    label: "Gemma 4 E2B (Phone)",
    runtime: "litert_lm",
    approximateSizeLabel: "~2.6 GB",
    minimumRamGb: 6,
    supportsVision: true,
    summary:
      "Fast, lightweight on-device model built for 8 GB phones like Pixel 9a.",
  },
  {
    key: "aicore",
    label: "Android AICore (Built-in)",
    runtime: "aicore",
    approximateSizeLabel: "Managed by Android",
    minimumRamGb: 11,
    supportsVision: false,
    summary:
      "Optional built-in Gemini Nano fallback on supported Android phones.",
  },
];

export function resolveRecommendedOnDeviceModel(
  totalRamGb: number | null | undefined,
): LocalAiRecommendedModel {
  if (
    typeof totalRamGb !== "number" ||
    !Number.isFinite(totalRamGb) ||
    totalRamGb < PIXEL_11_RECOMMENDED_RAM_THRESHOLD_GB
  ) {
    return "gemma-4-e2b";
  }
  return "gemma-4-e4b";
}

export function inferLocalModelKeyFromFileName(
  fileName: string,
): LocalAiModelKey {
  const normalized = fileName.trim().toLowerCase();
  if (normalized.includes("e4b") || normalized.includes("4b")) {
    return "gemma-4-e4b";
  }
  if (normalized.includes("e2b") || normalized.includes("2b")) {
    return "gemma-4-e2b";
  }
  return "custom";
}

/**
 * Builds the RAM-aware Tier-1 on-device fallback sequence:
 * - 12+ GB Pixel 11 with AICore: Gemma 4 E4B -> Gemma 4 E2B -> AICore
 * - 8 GB Pixel 9a (no AICore):   Gemma 4 E2B -> optional Gemma 4 E4B
 */
export function buildTier1OnDeviceFallbackOrder(
  capabilities: Pick<
    LocalAiDeviceCapabilities,
    "recommendedModel" | "aicoreAvailable"
  >,
): LocalAiTier1Candidate[] {
  const order: LocalAiTier1Candidate[] =
    capabilities.recommendedModel === "gemma-4-e4b"
      ? ["gemma-4-e4b", "gemma-4-e2b"]
      : ["gemma-4-e2b", "gemma-4-e4b"];

  if (capabilities.aicoreAvailable) {
    order.push("aicore");
  }

  return order;
}

export function describeOnDeviceRuntimeStatus(
  capabilities: LocalAiDeviceCapabilities,
): string {
  if (!capabilities.nativeModuleAvailable) {
    return "Install the Android app build to run AI models directly on your phone. Expo Go, iOS, and Web use your Mac or cloud providers instead.";
  }

  const installedCount = capabilities.installedLocalModels.length;
  const recommendedLabel =
    capabilities.recommendedModel === "gemma-4-e4b"
      ? "Gemma 4 E4B"
      : "Gemma 4 E2B";

  if (installedCount === 0 && !capabilities.aicoreAvailable) {
    return `Your phone is ready for ${recommendedLabel}. Download a local model in Settings to run AI privately on your phone.`;
  }

  if (installedCount === 0 && capabilities.aicoreAvailable) {
    return `Android AICore is ready on your phone. You can also download ${recommendedLabel} for full offline chat and receipt scanning.`;
  }

  const plural = installedCount === 1 ? "model" : "models";
  return `${installedCount} local ${plural} ready on your phone (${recommendedLabel} recommended for your ${capabilities.totalRamGb.toFixed(1)} GB RAM).`;
}

export const LocalAiModuleService = {
  isNativeAvailable: (): boolean => isNativeLocalAiModuleAvailable(),

  getCapabilities: async (): Promise<LocalAiDeviceCapabilities> => {
    return getDeviceCapabilities();
  },

  listInstalledModels: async (): Promise<InstalledLocalModel[]> => {
    return listInstalledModels();
  },

  getModelsDirectory: async (): Promise<string | null> => {
    return getModelsDirectory();
  },

  loadModel: async (
    options: LocalAiLoadModelOptions,
  ): Promise<LocalAiLoadModelResult> => {
    return loadModel(options);
  },

  generateText: async (
    options: LocalAiGenerateTextOptions,
  ): Promise<LocalAiGenerationResult> => {
    return generateText(options);
  },

  generateWithImage: async (
    options: LocalAiGenerateWithImageOptions,
  ): Promise<LocalAiGenerationResult> => {
    return generateWithImage(options);
  },

  generateWithAiCore: async (
    options: LocalAiGenerateTextOptions,
  ): Promise<LocalAiGenerationResult> => {
    return generateWithAiCore(options);
  },

  unloadModel: async (): Promise<boolean> => {
    return unloadModel();
  },

  deleteModel: async (fileName: string): Promise<boolean> => {
    return deleteModel(fileName);
  },
};

export { LocalAiUnavailableError };
export type {
  InstalledLocalModel,
  LocalAiDeviceCapabilities,
  LocalAiGenerateTextOptions,
  LocalAiGenerateWithImageOptions,
  LocalAiGenerationResult,
  LocalAiLoadModelOptions,
  LocalAiLoadModelResult,
  LocalAiModelKey,
  LocalAiRecommendedModel,
};
