export type LocalAiRecommendedModel = "gemma-4-e4b" | "gemma-4-e2b";

export type LocalAiModelKey = LocalAiRecommendedModel | "custom";

export type LocalAiModelFormat = "litertlm" | "task";

export type LocalAiCoreStatus =
  | "available"
  | "downloadable"
  | "downloading"
  | "unavailable";

export type AiCoreVariant = "full" | "fast" | "full_preview" | "fast_preview";

export interface AiCoreModelInfo {
  id: `aicore:${AiCoreVariant}`;
  variant: AiCoreVariant;
  label: string;
  description: string;
  status: Exclude<LocalAiCoreStatus, "unavailable">;
  available: boolean;
  baseModelName: string | null;
}

export type LocalAiRuntimeEnvironment =
  | "android_native"
  | "expo_go_or_unsupported";

export type LocalAiBackendPreference = "auto" | "gpu" | "cpu";

export interface InstalledLocalModel {
  id: string;
  fileName: string;
  filePath: string;
  sizeBytes: number;
  format: LocalAiModelFormat;
  inferredModelKey: LocalAiModelKey;
  modifiedAt: string;
}

export interface LocalAiDeviceCapabilities {
  platform: string;
  nativeModuleAvailable: boolean;
  runtimeEnvironment: LocalAiRuntimeEnvironment;
  deviceModel: string;
  androidApiLevel: number | null;
  totalRamGb: number;
  availableRamGb: number;
  recommendedModel: LocalAiRecommendedModel;
  aicoreAvailable: boolean;
  aicoreStatus: LocalAiCoreStatus;
  aicoreModels: AiCoreModelInfo[];
  modelsDirectory: string | null;
  installedLocalModels: InstalledLocalModel[];
  loadedModelPath: string | null;
  activeBackend: string | null;
}

export interface LocalAiLoadModelOptions {
  modelPath: string;
  preferredBackend?: LocalAiBackendPreference;
  maxNumTokens?: number;
  enableVision?: boolean;
}

export interface LocalAiLoadModelResult {
  loaded: boolean;
  reused: boolean;
  modelPath: string;
  backendUsed: string;
  visionEnabled: boolean;
  loadTimeMs: number;
}

export interface LocalAiGenerateTextOptions {
  prompt: string;
  systemInstruction?: string;
  variant?: AiCoreVariant;
}

export interface LocalAiGenerateWithImageOptions {
  prompt: string;
  imagePath: string;
  systemInstruction?: string;
  variant?: AiCoreVariant;
}

export interface LocalAiGenerationResult {
  text: string;
  provider: "litert_lm" | "aicore";
  backendUsed: string;
  modelPath: string | null;
  durationMs: number;
}

export interface LocalAiNativeModule {
  getDeviceCapabilitiesAsync(): Promise<LocalAiDeviceCapabilities>;
  listInstalledModelsAsync(): Promise<InstalledLocalModel[]>;
  getModelsDirectoryAsync(): Promise<string>;
  loadModelAsync(
    options: LocalAiLoadModelOptions,
  ): Promise<LocalAiLoadModelResult>;
  generateTextAsync(
    options: LocalAiGenerateTextOptions,
  ): Promise<LocalAiGenerationResult>;
  generateWithImageAsync(
    options: LocalAiGenerateWithImageOptions,
  ): Promise<LocalAiGenerationResult>;
  generateWithAiCoreAsync(
    options: LocalAiGenerateTextOptions,
  ): Promise<LocalAiGenerationResult>;
  generateWithAiCoreImageAsync?(
    options: LocalAiGenerateWithImageOptions,
  ): Promise<LocalAiGenerationResult>;
  unloadModelAsync(): Promise<boolean>;
  deleteModelAsync(fileName: string): Promise<boolean>;
}
