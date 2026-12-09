import * as ImagePicker from "expo-image-picker";
import { runWithBackgroundLockSuspended } from "../../services/auth/biometricAuth";
import {
  AiChatService,
  type ScanReceiptRequestPayload,
  type ScanReceiptResponsePayload,
} from "./aiChat";
import {
  buildRoutingSegments,
  resolveTier1CandidateChain,
  type Tier1ExecutionCandidate,
} from "./localAi";
import {
  LocalAiModuleService,
  type LocalAiDeviceCapabilities,
} from "./localAiModule";
import type { AiProviderTier, AiTierModelPreferences } from "../types/ai";

export type ReceiptImageMimeType = "image/jpeg" | "image/png" | "image/webp";

export interface PickedReceiptImage {
  uri: string;
  base64: string;
  mimeType: ReceiptImageMimeType;
  fileName?: string;
  width?: number;
  height?: number;
}

export interface PickReceiptResult {
  canceled: boolean;
  permissionDenied?: boolean;
  message?: string;
  image?: PickedReceiptImage;
}

export interface ReceiptScanOptions {
  note?: string;
  provider?: string;
  model?: string;
  providerOrder?: AiProviderTier[];
  aiLocalOnly?: boolean;
  aiTierModels?: AiTierModelPreferences;
}

export interface ReceiptScannerDependencies {
  getCapabilities: () => Promise<LocalAiDeviceCapabilities>;
  loadModel: typeof LocalAiModuleService.loadModel;
  generateWithImage: typeof LocalAiModuleService.generateWithImage;
  generateWithAiCoreImage: typeof LocalAiModuleService.generateWithAiCoreImage;
  postReceiptScan: (
    payload: ScanReceiptRequestPayload,
  ) => Promise<ScanReceiptResponsePayload>;
}

const ON_DEVICE_RECEIPT_SYSTEM_INSTRUCTION =
  'You are a calm UK receipt scanner. Read the receipt photo and return ONLY valid raw JSON (no markdown, no emojis) with keys: merchant, amount (GBP number), date (YYYY-MM-DD), categoryName, accountName, scope ("household"|"shared"|"private"), responsibilityType ("personal"|"agreed_responsibility"|"reimbursable_split"), allocationMode ("mine"|"equal_split"|"partner"), lineItemsSummary, confidence (0-1).';

export function normalizeReceiptMimeType(
  rawMime?: string | null,
  uri?: string,
): ReceiptImageMimeType {
  const lowerMime = (rawMime ?? "").trim().toLowerCase();
  if (lowerMime === "image/png") return "image/png";
  if (lowerMime === "image/webp") return "image/webp";
  if (lowerMime === "image/jpeg" || lowerMime === "image/jpg") {
    return "image/jpeg";
  }

  const lowerUri = (uri ?? "").trim().toLowerCase();
  if (lowerUri.endsWith(".png")) return "image/png";
  if (lowerUri.endsWith(".webp")) return "image/webp";
  return "image/jpeg";
}

export async function pickReceiptImage(
  source: "camera" | "gallery",
): Promise<PickReceiptResult> {
  return runWithBackgroundLockSuspended(async () => {
    if (source === "camera") {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        return {
          canceled: true,
          permissionDenied: true,
          message:
            "Camera access is turned off. Allow camera access in your phone settings to photograph receipts, or pick one from your gallery instead.",
        };
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ["images"],
        allowsEditing: false,
        quality: 0.72,
        base64: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return { canceled: true };
      }

      const asset = result.assets[0];
      if (!asset.base64) {
        return {
          canceled: true,
          message:
            "We could not read that photo cleanly. Please try taking the photo again.",
        };
      }

      return {
        canceled: false,
        image: {
          uri: asset.uri,
          base64: asset.base64,
          mimeType: normalizeReceiptMimeType(asset.mimeType, asset.uri),
          fileName: asset.fileName ?? undefined,
          width: asset.width,
          height: asset.height,
        },
      };
    }

    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      return {
        canceled: true,
        permissionDenied: true,
        message:
          "Photo library access is turned off. Allow gallery access in your phone settings to choose a receipt photo.",
      };
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 0.72,
      base64: true,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return { canceled: true };
    }

    const asset = result.assets[0];
    if (!asset.base64) {
      return {
        canceled: true,
        message:
          "We could not read that image from your gallery. Please choose another receipt photo.",
      };
    }

    return {
      canceled: false,
      image: {
        uri: asset.uri,
        base64: asset.base64,
        mimeType: normalizeReceiptMimeType(asset.mimeType, asset.uri),
        fileName: asset.fileName ?? undefined,
        width: asset.width,
        height: asset.height,
      },
    };
  });
}

export function describeReceiptVisionRouting(
  providerOrder: AiProviderTier[],
  aiLocalOnly: boolean,
  capabilities: LocalAiDeviceCapabilities | null,
): string {
  const top = providerOrder[0] || "openai";
  const canRunOnPhone = Boolean(
    capabilities && resolveTier1CandidateChain(capabilities).length > 0,
  );

  if (top === "on_device" && canRunOnPhone) {
    return "Scans privately on your phone first so the receipt photo never leaves your device.";
  }
  if (aiLocalOnly) {
    return "Local Only is on — scans using your phone or local Mac Ollama, skipping paid cloud vision.";
  }
  if (top === "ollama") {
    return "Scans with your local Mac Ollama vision first, falling back smoothly if your Mac is away.";
  }
  return "Follows your AI Provider Priority order and always opens an editable draft before saving.";
}

async function runOnDeviceReceiptVision(
  image: PickedReceiptImage,
  options: ReceiptScanOptions,
  strictSingleModel: boolean,
  deps: ReceiptScannerDependencies,
): Promise<ScanReceiptResponsePayload> {
  const capabilities = await deps.getCapabilities();
  const preferredModel =
    options.model && options.model !== "default"
      ? options.model
      : options.aiTierModels?.on_device;
  const candidates = resolveTier1CandidateChain(
    capabilities,
    preferredModel,
    strictSingleModel,
  );

  if (candidates.length === 0) {
    throw new Error(
      capabilities.nativeModuleAvailable
        ? "No on-device vision model is ready on your phone yet. Download Gemma 4 in Settings or use Auto priority."
        : "On-device receipt vision requires the installed Android app build (Expo Go uses Mac Ollama or Cloud vision instead).",
    );
  }

  const userPrompt = options.note?.trim()
    ? `Extract merchant, GBP total, date, category, and couple split from this UK receipt. Note: ${options.note.trim()}`
    : "Extract merchant, GBP total, date, category, and couple split from this UK receipt.";

  let lastError: unknown = null;

  for (const candidate of candidates) {
    try {
      const rawJson = await invokeVisionCandidate(
        candidate,
        userPrompt,
        image.uri,
        deps,
      );
      if (rawJson.trim().length > 0) {
        // Zero-upload privacy: only send extracted JSON text to NestJS for UUID draft building
        return await deps.postReceiptScan({
          rawExtractionJson: rawJson.trim(),
          note: options.note?.trim() || undefined,
          providerUsed: "on_device",
          modelUsed: candidate.label,
        });
      }
    } catch (err) {
      lastError = err;
      console.warn(
        `[ReceiptScanner] Tier-1 vision candidate "${candidate.label}" failed:`,
        err instanceof Error ? err.message : err,
      );
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("On-device vision could not read this receipt.");
}

async function invokeVisionCandidate(
  candidate: Tier1ExecutionCandidate,
  prompt: string,
  imagePath: string,
  deps: Pick<
    ReceiptScannerDependencies,
    "loadModel" | "generateWithImage" | "generateWithAiCoreImage"
  >,
): Promise<string> {
  if (candidate.kind === "aicore") {
    const result = await deps.generateWithAiCoreImage({
      prompt,
      imagePath,
      systemInstruction: ON_DEVICE_RECEIPT_SYSTEM_INSTRUCTION,
      variant: candidate.variant,
    });
    return result.text;
  }

  await deps.loadModel({
    modelPath: candidate.modelPath,
    preferredBackend: "auto",
    enableVision: true,
  });
  const result = await deps.generateWithImage({
    prompt,
    imagePath,
    systemInstruction: ON_DEVICE_RECEIPT_SYSTEM_INSTRUCTION,
  });
  return result.text;
}

const DEFAULT_DEPS: ReceiptScannerDependencies = {
  getCapabilities: LocalAiModuleService.getCapabilities,
  loadModel: LocalAiModuleService.loadModel,
  generateWithImage: LocalAiModuleService.generateWithImage,
  generateWithAiCoreImage: LocalAiModuleService.generateWithAiCoreImage,
  postReceiptScan: (payload) => AiChatService.scanReceipt(payload),
};

export async function scanReceiptHybrid(
  image: PickedReceiptImage,
  options: ReceiptScanOptions = {},
  deps: ReceiptScannerDependencies = DEFAULT_DEPS,
): Promise<ScanReceiptResponsePayload> {
  const normalizedProvider = (options.provider || "auto").trim().toLowerCase();

  if (normalizedProvider === "on_device") {
    return runOnDeviceReceiptVision(
      image,
      options,
      Boolean(options.model && options.model !== "default"),
      deps,
    );
  }

  if (
    normalizedProvider === "openai" ||
    normalizedProvider === "gemini" ||
    normalizedProvider === "ollama"
  ) {
    if (
      options.aiLocalOnly &&
      (normalizedProvider === "openai" || normalizedProvider === "gemini")
    ) {
      throw new Error(
        "Local Only mode is enabled. Paid cloud vision providers are blocked in your Settings.",
      );
    }
    return deps.postReceiptScan({
      imageBase64: image.base64,
      mimeType: image.mimeType,
      note: options.note?.trim() || undefined,
      provider: normalizedProvider,
      model: options.model,
    });
  }

  const segments = buildRoutingSegments(
    options.providerOrder,
    Boolean(options.aiLocalOnly),
  );
  const useStrictSegments = segments.length > 1 || Boolean(options.aiLocalOnly);
  let lastError: unknown = null;

  for (const segment of segments) {
    if (segment.kind === "client") {
      try {
        return await runOnDeviceReceiptVision(image, options, false, deps);
      } catch (err) {
        lastError = err;
        console.warn(
          "[ReceiptScanner] Tier-1 phone vision unavailable, falling back to next tier:",
          err instanceof Error ? err.message : err,
        );
      }
      continue;
    }

    if (segment.kind !== "server") {
      continue;
    }

    try {
      return await deps.postReceiptScan({
        imageBase64: image.base64,
        mimeType: image.mimeType,
        note: options.note?.trim() || undefined,
        provider: "auto",
        model: options.model || "default",
        providerOrder: segment.providers,
        ...(useStrictSegments ? { strictProviderOrder: true } : {}),
      });
    } catch (err) {
      lastError = err;
      console.warn(
        `[ReceiptScanner] Vision segment (${segment.providers.join(" -> ")}) failed:`,
        err instanceof Error ? err.message : err,
      );
    }
  }

  if (options.aiLocalOnly) {
    throw new Error(
      "Local Only mode is enabled, and neither your phone nor your Mac Ollama could scan this receipt right now. Paid cloud vision was skipped.",
    );
  }

  if (lastError instanceof Error) {
    throw lastError;
  }

  throw new Error(
    "We could not scan this receipt right now. Please try again or log the expense manually.",
  );
}
