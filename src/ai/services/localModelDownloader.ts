import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import {
  LOCAL_AI_MODELS_SUBDIR,
  LocalAiModuleService,
  inferLocalModelKeyFromFileName,
  type InstalledLocalModel,
  type LocalAiRecommendedModel,
} from "./localAiModule";

export interface DownloadableLocalModelSpec {
  key: LocalAiRecommendedModel;
  label: string;
  fileName: string;
  downloadUrl: string;
  modelPageUrl: string;
  approximateSizeBytes: number;
  approximateSizeLabel: string;
  minVerifiedBytes: number;
  recommendedFor: string;
  description: string;
}

export interface LocalModelDownloadProgress {
  modelKey: LocalAiRecommendedModel;
  bytesWritten: number;
  totalBytesExpected: number;
  progressRatio: number;
}

export interface ActiveModelDownloadHandle {
  start: () => Promise<InstalledLocalModel>;
  pause: () => Promise<void>;
  resume: () => Promise<InstalledLocalModel>;
  cancel: () => Promise<void>;
}

export interface ImportLocalModelResult {
  canceled: boolean;
  model?: InstalledLocalModel;
}

const SUPPORTED_MODEL_EXTENSIONS = [".litertlm", ".task"] as const;
const BYTES_PER_KB = 1024;
const BYTES_PER_MB = BYTES_PER_KB * 1024;
const BYTES_PER_GB = BYTES_PER_MB * 1024;

export const DOWNLOADABLE_LOCAL_MODELS: DownloadableLocalModelSpec[] = [
  {
    key: "gemma-4-e2b",
    label: "Gemma 4 E2B",
    fileName: "gemma-4-E2B-it.litertlm",
    downloadUrl:
      "https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm/resolve/main/gemma-4-E2B-it.litertlm",
    modelPageUrl:
      "https://huggingface.co/litert-community/gemma-4-E2B-it-litert-lm",
    approximateSizeBytes: 2_580_000_000,
    approximateSizeLabel: "~2.6 GB",
    minVerifiedBytes: 1_000_000,
    recommendedFor: "8 GB RAM phones (Pixel 9a)",
    description:
      "Fast, lightweight model for 8 GB phones. Handles offline finance chat and receipt photos.",
  },
  {
    key: "gemma-4-e4b",
    label: "Gemma 4 E4B",
    fileName: "gemma-4-E4B-it.litertlm",
    downloadUrl:
      "https://huggingface.co/litert-community/gemma-4-E4B-it-litert-lm/resolve/main/gemma-4-E4B-it.litertlm",
    modelPageUrl:
      "https://huggingface.co/litert-community/gemma-4-E4B-it-litert-lm",
    approximateSizeBytes: 3_650_000_000,
    approximateSizeLabel: "~3.7 GB",
    minVerifiedBytes: 1_000_000,
    recommendedFor: "12+ GB RAM phones (Pixel 11)",
    description:
      "Richer reasoning and receipt extraction built for phones with 12 GB RAM or more.",
  },
];

export function formatBytesHuman(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 B";
  }
  if (bytes >= BYTES_PER_GB) {
    return `${(bytes / BYTES_PER_GB).toFixed(2)} GB`;
  }
  if (bytes >= BYTES_PER_MB) {
    return `${(bytes / BYTES_PER_MB).toFixed(1)} MB`;
  }
  if (bytes >= BYTES_PER_KB) {
    return `${Math.round(bytes / BYTES_PER_KB)} KB`;
  }
  return `${Math.round(bytes)} B`;
}

export function isSupportedLocalModelFileName(fileName: string): boolean {
  const lower = fileName.trim().toLowerCase();
  return SUPPORTED_MODEL_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

export function sanitizeLocalModelFileName(rawFileName: string): string {
  const trimmed = rawFileName.trim();
  if (
    !trimmed ||
    trimmed.includes("/") ||
    trimmed.includes("\\") ||
    trimmed.includes("..")
  ) {
    throw new Error("Invalid model file name.");
  }
  return trimmed;
}

function normalizeDirectoryUri(rawPath: string): string {
  const withScheme = rawPath.startsWith("file://")
    ? rawPath
    : `file://${rawPath}`;
  return withScheme.endsWith("/") ? withScheme : `${withScheme}/`;
}

export async function ensureLocalModelsDirectoryUri(): Promise<string> {
  const nativeDir = await LocalAiModuleService.getModelsDirectory().catch(
    () => null,
  );
  const baseUri = nativeDir
    ? normalizeDirectoryUri(nativeDir)
    : FileSystem.documentDirectory
      ? `${normalizeDirectoryUri(FileSystem.documentDirectory)}${LOCAL_AI_MODELS_SUBDIR}/`
      : null;

  if (!baseUri) {
    throw new Error(
      "Local file storage is not available in this environment.",
    );
  }

  await FileSystem.makeDirectoryAsync(baseUri, { intermediates: true });
  return baseUri;
}

export async function listAllInstalledLocalModels(): Promise<
  InstalledLocalModel[]
> {
  const byFileName = new Map<string, InstalledLocalModel>();

  try {
    const nativeModels = await LocalAiModuleService.listInstalledModels();
    for (const model of nativeModels) {
      byFileName.set(model.fileName, model);
    }
  } catch {
    // Fall back cleanly to expo-file-system scan below
  }

  try {
    const directoryUri = await ensureLocalModelsDirectoryUri();
    const entries = await FileSystem.readDirectoryAsync(directoryUri);

    for (const entryName of entries) {
      if (
        byFileName.has(entryName) ||
        entryName.endsWith(".part") ||
        !isSupportedLocalModelFileName(entryName)
      ) {
        continue;
      }

      const fileUri = `${directoryUri}${entryName}`;
      const info = await FileSystem.getInfoAsync(fileUri);
      if (!info.exists || info.isDirectory) {
        continue;
      }
      const sizeBytes = typeof info.size === "number" ? info.size : 0;
      if (sizeBytes <= 0) {
        continue;
      }

      const format = entryName.toLowerCase().endsWith(".task")
        ? "task"
        : "litertlm";
      const modifiedAt =
        typeof info.modificationTime === "number" && info.modificationTime > 0
          ? new Date(info.modificationTime * 1000).toISOString()
          : new Date().toISOString();

      byFileName.set(entryName, {
        id: entryName,
        fileName: entryName,
        filePath: fileUri.replace(/^file:\/\//, ""),
        sizeBytes,
        format,
        inferredModelKey: inferLocalModelKeyFromFileName(entryName),
        modifiedAt,
      });
    }
  } catch {
    // Ignore storage inspection failures on unsupported platforms such as Web
  }

  return Array.from(byFileName.values()).sort((a, b) =>
    b.modifiedAt.localeCompare(a.modifiedAt),
  );
}

async function verifyAndFinalizeDownloadedFile(
  spec: DownloadableLocalModelSpec,
  partUri: string,
  finalUri: string,
  httpStatus: number | undefined,
): Promise<InstalledLocalModel> {
  if (httpStatus !== undefined && (httpStatus < 200 || httpStatus >= 300)) {
    await FileSystem.deleteAsync(partUri, { idempotent: true });
    if (httpStatus === 401 || httpStatus === 403) {
      throw new Error(
        "This model requires accepting its license first. Tap Open Model Page in Browser, download the file, then use Import Downloaded File.",
      );
    }
    throw new Error(
      `The model server returned status ${httpStatus}. Please try again or use Open Model Page in Browser.`,
    );
  }

  const partInfo = await FileSystem.getInfoAsync(partUri);
  const verifiedBytes =
    partInfo.exists && !partInfo.isDirectory && typeof partInfo.size === "number"
      ? partInfo.size
      : 0;

  if (!partInfo.exists || verifiedBytes < spec.minVerifiedBytes) {
    await FileSystem.deleteAsync(partUri, { idempotent: true });
    throw new Error(
      "The downloaded file looked incomplete or invalid. Please retry or download it in your browser and import it.",
    );
  }

  await FileSystem.deleteAsync(finalUri, { idempotent: true });
  await FileSystem.moveAsync({ from: partUri, to: finalUri });

  return {
    id: spec.fileName,
    fileName: spec.fileName,
    filePath: finalUri.replace(/^file:\/\//, ""),
    sizeBytes: verifiedBytes,
    format: spec.fileName.toLowerCase().endsWith(".task") ? "task" : "litertlm",
    inferredModelKey: spec.key,
    modifiedAt: new Date().toISOString(),
  };
}

export async function createResumableModelDownload(
  spec: DownloadableLocalModelSpec,
  onProgress: (progress: LocalModelDownloadProgress) => void,
): Promise<ActiveModelDownloadHandle> {
  const directoryUri = await ensureLocalModelsDirectoryUri();
  const partUri = `${directoryUri}${spec.fileName}.part`;
  const finalUri = `${directoryUri}${spec.fileName}`;

  const downloadTask = FileSystem.createDownloadResumable(
    spec.downloadUrl,
    partUri,
    {},
    (progressData) => {
      const totalBytesExpected =
        progressData.totalBytesExpectedToWrite > 0
          ? progressData.totalBytesExpectedToWrite
          : spec.approximateSizeBytes;
      const ratio =
        totalBytesExpected > 0
          ? Math.min(1, progressData.totalBytesWritten / totalBytesExpected)
          : 0;
      onProgress({
        modelKey: spec.key,
        bytesWritten: progressData.totalBytesWritten,
        totalBytesExpected,
        progressRatio: ratio,
      });
    },
  );

  const finalize = async (
    result: FileSystem.FileSystemDownloadResult | undefined,
  ): Promise<InstalledLocalModel> => {
    if (!result) {
      throw new Error("Download was paused or cancelled before finishing.");
    }
    return verifyAndFinalizeDownloadedFile(
      spec,
      partUri,
      finalUri,
      result.status,
    );
  };

  return {
    start: async () => {
      await FileSystem.deleteAsync(partUri, { idempotent: true });
      const result = await downloadTask.downloadAsync();
      return finalize(result);
    },
    pause: async () => {
      await downloadTask.pauseAsync();
    },
    resume: async () => {
      const result = await downloadTask.resumeAsync();
      return finalize(result);
    },
    cancel: async () => {
      try {
        await downloadTask.cancelAsync();
      } catch {
        // Ignore cancellation errors if already stopped
      }
      await FileSystem.deleteAsync(partUri, { idempotent: true });
    },
  };
}

export async function importLocalModelFromDevice(): Promise<ImportLocalModelResult> {
  const picked = await DocumentPicker.getDocumentAsync({
    type: "*/*",
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (picked.canceled || !picked.assets || picked.assets.length === 0) {
    return { canceled: true };
  }

  const asset = picked.assets[0];
  const rawName = asset.name?.trim() || "";
  if (!isSupportedLocalModelFileName(rawName)) {
    throw new Error(
      "Please choose a .litertlm or .task AI model file downloaded for your phone.",
    );
  }

  const safeName = sanitizeLocalModelFileName(rawName);
  const directoryUri = await ensureLocalModelsDirectoryUri();
  const destinationUri = `${directoryUri}${safeName}`;

  await FileSystem.deleteAsync(destinationUri, { idempotent: true });
  await FileSystem.copyAsync({
    from: asset.uri,
    to: destinationUri,
  });

  const info = await FileSystem.getInfoAsync(destinationUri);
  const sizeBytes =
    info.exists && !info.isDirectory && typeof info.size === "number"
      ? info.size
      : asset.size || 0;

  if (sizeBytes <= 0) {
    await FileSystem.deleteAsync(destinationUri, { idempotent: true });
    throw new Error("That file appears to be empty. Please choose a valid model file.");
  }

  return {
    canceled: false,
    model: {
      id: safeName,
      fileName: safeName,
      filePath: destinationUri.replace(/^file:\/\//, ""),
      sizeBytes,
      format: safeName.toLowerCase().endsWith(".task") ? "task" : "litertlm",
      inferredModelKey: inferLocalModelKeyFromFileName(safeName),
      modifiedAt: new Date().toISOString(),
    },
  };
}

export async function deleteInstalledLocalModel(
  fileName: string,
): Promise<boolean> {
  const safeName = sanitizeLocalModelFileName(fileName);
  let deleted = false;

  if (LocalAiModuleService.isNativeAvailable()) {
    try {
      deleted = await LocalAiModuleService.deleteModel(safeName);
    } catch {
      // Fall through to FileSystem cleanup
    }
  }

  try {
    const directoryUri = await ensureLocalModelsDirectoryUri();
    const targetUri = `${directoryUri}${safeName}`;
    const info = await FileSystem.getInfoAsync(targetUri);
    if (info.exists) {
      await FileSystem.deleteAsync(targetUri, { idempotent: true });
      deleted = true;
    }
  } catch {
    // Ignore when already removed natively
  }

  return deleted;
}
