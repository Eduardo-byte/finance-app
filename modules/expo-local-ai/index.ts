import { requireOptionalNativeModule } from "expo-modules-core";
import { Platform } from "react-native";
import type {
  InstalledLocalModel,
  LocalAiDeviceCapabilities,
  LocalAiGenerateTextOptions,
  LocalAiGenerateWithImageOptions,
  LocalAiGenerationResult,
  LocalAiLoadModelOptions,
  LocalAiLoadModelResult,
  LocalAiNativeModule,
} from "./src/ExpoLocalAi.types";

export * from "./src/ExpoLocalAi.types";

export const LOCAL_AI_NATIVE_MODULE_NAME = "ExpoLocalAi";

export class LocalAiUnavailableError extends Error {
  readonly code = "LOCAL_AI_UNAVAILABLE";

  constructor(
    message = "On-device phone AI requires an Android development or release build of Cadence. It is not available inside Expo Go, iOS, or Web.",
  ) {
    super(message);
    this.name = "LocalAiUnavailableError";
  }
}

function getOptionalNativeModule(): LocalAiNativeModule | null {
  try {
    return requireOptionalNativeModule<LocalAiNativeModule>(
      LOCAL_AI_NATIVE_MODULE_NAME,
    );
  } catch {
    return null;
  }
}

export function isNativeLocalAiModuleAvailable(): boolean {
  return getOptionalNativeModule() !== null;
}

export function buildFallbackCapabilities(): LocalAiDeviceCapabilities {
  return {
    platform: Platform.OS,
    nativeModuleAvailable: false,
    runtimeEnvironment: "expo_go_or_unsupported",
    deviceModel: Platform.OS,
    androidApiLevel:
      Platform.OS === "android" && typeof Platform.Version === "number"
        ? Platform.Version
        : null,
    totalRamGb: 0,
    availableRamGb: 0,
    recommendedModel: "gemma-4-e2b",
    aicoreAvailable: false,
    aicoreStatus: "unavailable",
    modelsDirectory: null,
    installedLocalModels: [],
    loadedModelPath: null,
    activeBackend: null,
  };
}

export async function getDeviceCapabilities(): Promise<LocalAiDeviceCapabilities> {
  const nativeModule = getOptionalNativeModule();
  if (!nativeModule) {
    return buildFallbackCapabilities();
  }
  return nativeModule.getDeviceCapabilitiesAsync();
}

export async function listInstalledModels(): Promise<InstalledLocalModel[]> {
  const nativeModule = getOptionalNativeModule();
  if (!nativeModule) {
    return [];
  }
  return nativeModule.listInstalledModelsAsync();
}

export async function getModelsDirectory(): Promise<string | null> {
  const nativeModule = getOptionalNativeModule();
  if (!nativeModule) {
    return null;
  }
  return nativeModule.getModelsDirectoryAsync();
}

export async function loadModel(
  options: LocalAiLoadModelOptions,
): Promise<LocalAiLoadModelResult> {
  const nativeModule = getOptionalNativeModule();
  if (!nativeModule) {
    throw new LocalAiUnavailableError();
  }
  return nativeModule.loadModelAsync(options);
}

export async function generateText(
  options: LocalAiGenerateTextOptions,
): Promise<LocalAiGenerationResult> {
  const nativeModule = getOptionalNativeModule();
  if (!nativeModule) {
    throw new LocalAiUnavailableError();
  }
  return nativeModule.generateTextAsync(options);
}

export async function generateWithImage(
  options: LocalAiGenerateWithImageOptions,
): Promise<LocalAiGenerationResult> {
  const nativeModule = getOptionalNativeModule();
  if (!nativeModule) {
    throw new LocalAiUnavailableError();
  }
  return nativeModule.generateWithImageAsync(options);
}

export async function generateWithAiCore(
  options: LocalAiGenerateTextOptions,
): Promise<LocalAiGenerationResult> {
  const nativeModule = getOptionalNativeModule();
  if (!nativeModule) {
    throw new LocalAiUnavailableError();
  }
  return nativeModule.generateWithAiCoreAsync(options);
}

export async function unloadModel(): Promise<boolean> {
  const nativeModule = getOptionalNativeModule();
  if (!nativeModule) {
    return false;
  }
  return nativeModule.unloadModelAsync();
}

export async function deleteModel(fileName: string): Promise<boolean> {
  const nativeModule = getOptionalNativeModule();
  if (!nativeModule) {
    throw new LocalAiUnavailableError();
  }
  return nativeModule.deleteModelAsync(fileName);
}

export const ExpoLocalAi = {
  isNativeLocalAiModuleAvailable,
  buildFallbackCapabilities,
  getDeviceCapabilities,
  listInstalledModels,
  getModelsDirectory,
  loadModel,
  generateText,
  generateWithImage,
  generateWithAiCore,
  unloadModel,
  deleteModel,
};

export default ExpoLocalAi;
