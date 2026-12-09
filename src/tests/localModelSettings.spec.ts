import * as fs from "fs";
import * as path from "path";
import * as DocumentPicker from "expo-document-picker";
import * as FileSystem from "expo-file-system/legacy";
import { LocalAiModuleService } from "../ai/services/localAiModule";
import {
  DOWNLOADABLE_LOCAL_MODELS,
  createResumableModelDownload,
  deleteInstalledLocalModel,
  formatBytesHuman,
  importLocalModelFromDevice,
  isSupportedLocalModelFileName,
  listAllInstalledLocalModels,
  sanitizeLocalModelFileName,
} from "../ai/services/localModelDownloader";
import {
  AI_PROVIDER_LABELS,
  AI_PROVIDER_ORDER_PRESETS,
  AI_TIER_MODEL_PRESETS,
} from "../ai/types/ai";

jest.mock("expo-document-picker", () => ({
  getDocumentAsync: jest.fn(),
}));

jest.mock("expo-file-system/legacy", () => ({
  documentDirectory: "file:///data/user/0/com.edbrito.financeapp/files/",
  makeDirectoryAsync: jest.fn().mockResolvedValue(undefined),
  readDirectoryAsync: jest.fn().mockResolvedValue([]),
  getInfoAsync: jest.fn().mockResolvedValue({ exists: false }),
  copyAsync: jest.fn().mockResolvedValue(undefined),
  moveAsync: jest.fn().mockResolvedValue(undefined),
  deleteAsync: jest.fn().mockResolvedValue(undefined),
  createDownloadResumable: jest.fn(),
}));

jest.mock("../ai/services/localAiModule", () => ({
  LOCAL_AI_MODELS_SUBDIR: "cadence-models",
  inferLocalModelKeyFromFileName: (name: string) => {
    const lower = name.toLowerCase();
    if (lower.includes("e4b") || lower.includes("4b")) return "gemma-4-e4b";
    if (lower.includes("e2b") || lower.includes("2b")) return "gemma-4-e2b";
    return "custom";
  },
  LocalAiModuleService: {
    isNativeAvailable: jest.fn().mockReturnValue(false),
    getModelsDirectory: jest.fn().mockResolvedValue(null),
    listInstalledModels: jest.fn().mockResolvedValue([]),
    deleteModel: jest.fn().mockResolvedValue(false),
  },
}));

describe("Phase 13, Milestone 13.2 — On-Device Model Downloader & 4-Provider Settings", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    (LocalAiModuleService.isNativeAvailable as jest.Mock).mockReturnValue(
      false,
    );
    (LocalAiModuleService.getModelsDirectory as jest.Mock).mockResolvedValue(
      null,
    );
    (LocalAiModuleService.listInstalledModels as jest.Mock).mockResolvedValue(
      [],
    );
  });

  it("formats byte sizes and validates model filenames strictly", () => {
    expect(formatBytesHuman(0)).toBe("0 B");
    expect(formatBytesHuman(512)).toBe("512 B");
    expect(formatBytesHuman(2048)).toBe("2 KB");
    expect(formatBytesHuman(50 * 1024 * 1024)).toBe("50.0 MB");
    expect(formatBytesHuman(2_580_000_000)).toBe("2.40 GB");

    expect(isSupportedLocalModelFileName("gemma-4-E2B-it.litertlm")).toBe(true);
    expect(isSupportedLocalModelFileName("custom-model.TASK")).toBe(true);
    expect(isSupportedLocalModelFileName("bank-statement.pdf")).toBe(false);
    expect(isSupportedLocalModelFileName("photo.jpg")).toBe(false);

    expect(sanitizeLocalModelFileName("gemma-4-E2B-it.litertlm")).toBe(
      "gemma-4-E2B-it.litertlm",
    );
    expect(() => sanitizeLocalModelFileName("../secret.litertlm")).toThrow();
    expect(() => sanitizeLocalModelFileName("dir/model.litertlm")).toThrow();
    expect(() => sanitizeLocalModelFileName("   ")).toThrow();
  });

  it("lists installed models cleanly from expo-file-system while skipping .part temp files", async () => {
    (FileSystem.readDirectoryAsync as jest.Mock).mockResolvedValueOnce([
      "gemma-4-E2B-it.litertlm",
      "gemma-4-E4B-it.litertlm.part",
      "notes.txt",
    ]);
    (FileSystem.getInfoAsync as jest.Mock).mockResolvedValueOnce({
      exists: true,
      isDirectory: false,
      size: 2_580_000_000,
      modificationTime: 1_765_000_000,
    });

    const models = await listAllInstalledLocalModels();
    expect(models).toHaveLength(1);
    expect(models[0].fileName).toBe("gemma-4-E2B-it.litertlm");
    expect(models[0].inferredModelKey).toBe("gemma-4-e2b");
    expect(models[0].sizeBytes).toBe(2_580_000_000);
  });

  it("runs resumable download with live progress, verifies file size, and supports pause/cancel", async () => {
    const e2bSpec = DOWNLOADABLE_LOCAL_MODELS.find(
      (item) => item.key === "gemma-4-e2b",
    )!;
    const progressEvents: number[] = [];

    const mockDownloadTask = {
      downloadAsync: jest.fn().mockResolvedValue({ status: 200 }),
      pauseAsync: jest.fn().mockResolvedValue(undefined),
      resumeAsync: jest.fn().mockResolvedValue({ status: 200 }),
      cancelAsync: jest.fn().mockResolvedValue(undefined),
    };

    (FileSystem.createDownloadResumable as jest.Mock).mockImplementationOnce(
      (
        _url: string,
        _uri: string,
        _opts: unknown,
        cb: (p: {
          totalBytesWritten: number;
          totalBytesExpectedToWrite: number;
        }) => void,
      ) => {
        cb({
          totalBytesWritten: 1_290_000_000,
          totalBytesExpectedToWrite: 2_580_000_000,
        });
        return mockDownloadTask;
      },
    );
    (FileSystem.getInfoAsync as jest.Mock).mockResolvedValueOnce({
      exists: true,
      isDirectory: false,
      size: 2_580_000_000,
    });

    const handle = await createResumableModelDownload(e2bSpec, (progress) => {
      progressEvents.push(progress.progressRatio);
    });
    const installed = await handle.start();

    expect(progressEvents).toEqual([0.5]);
    expect(installed.fileName).toBe("gemma-4-E2B-it.litertlm");
    expect(FileSystem.moveAsync).toHaveBeenCalledTimes(1);

    await handle.pause();
    expect(mockDownloadTask.pauseAsync).toHaveBeenCalledTimes(1);

    await handle.cancel();
    expect(mockDownloadTask.cancelAsync).toHaveBeenCalledTimes(1);
    expect(FileSystem.deleteAsync).toHaveBeenCalled();
  });

  it("rejects incomplete or gated 403 downloads cleanly and deletes temp .part file", async () => {
    const e4bSpec = DOWNLOADABLE_LOCAL_MODELS.find(
      (item) => item.key === "gemma-4-e4b",
    )!;

    (FileSystem.createDownloadResumable as jest.Mock).mockReturnValueOnce({
      downloadAsync: jest.fn().mockResolvedValue({ status: 403 }),
      pauseAsync: jest.fn(),
      resumeAsync: jest.fn(),
      cancelAsync: jest.fn(),
    });

    const handle = await createResumableModelDownload(e4bSpec, () => {});
    await expect(handle.start()).rejects.toThrow(/accepting its license/i);
    expect(FileSystem.deleteAsync).toHaveBeenCalled();
  });

  it("imports valid .litertlm files via picker, rejects unsupported extensions, and deletes safely", async () => {
    (DocumentPicker.getDocumentAsync as jest.Mock).mockResolvedValueOnce({
      canceled: false,
      assets: [{ name: "statement.pdf", uri: "file:///tmp/statement.pdf" }],
    });
    await expect(importLocalModelFromDevice()).rejects.toThrow(
      /\.litertlm or \.task/i,
    );

    (DocumentPicker.getDocumentAsync as jest.Mock).mockResolvedValueOnce({
      canceled: false,
      assets: [
        {
          name: "gemma-4-E4B-it.litertlm",
          uri: "file:///tmp/gemma-4-E4B-it.litertlm",
          size: 3_650_000_000,
        },
      ],
    });
    (FileSystem.getInfoAsync as jest.Mock).mockResolvedValueOnce({
      exists: true,
      isDirectory: false,
      size: 3_650_000_000,
    });

    const imported = await importLocalModelFromDevice();
    expect(imported.canceled).toBe(false);
    expect(imported.model?.fileName).toBe("gemma-4-E4B-it.litertlm");
    expect(imported.model?.inferredModelKey).toBe("gemma-4-e4b");
    expect(FileSystem.copyAsync).toHaveBeenCalledTimes(1);

    (FileSystem.getInfoAsync as jest.Mock).mockResolvedValueOnce({
      exists: true,
    });
    expect(await deleteInstalledLocalModel("gemma-4-E4B-it.litertlm")).toBe(
      true,
    );
    await expect(
      deleteInstalledLocalModel("../evil.litertlm"),
    ).rejects.toThrow();
  });

  it("enforces 4-provider presets, <500 lines on all Settings TSX files, zero emojis, and zero supabase.from()", () => {
    expect(AI_PROVIDER_ORDER_PRESETS.map((p) => p.id)).toEqual([
      "phone_first",
      "mac_first",
      "openai_first",
      "gemini_first",
    ]);
    expect(Object.keys(AI_PROVIDER_LABELS).sort()).toEqual([
      "gemini",
      "ollama",
      "on_device",
      "openai",
    ]);
    expect(Object.keys(AI_TIER_MODEL_PRESETS).sort()).toEqual([
      "gemini",
      "ollama",
      "on_device",
      "openai",
    ]);

    const emojiRe = /\p{Extended_Pictographic}/u;
    const filesToAudit = [
      path.resolve(__dirname, "..", "ai", "components", "AiRoutingSettingsCard.tsx"),
      path.resolve(__dirname, "..", "ai", "components", "AiTierModelSelector.tsx"),
      path.resolve(__dirname, "..", "ai", "components", "BuiltInAiCoreModelsSection.tsx"),
      path.resolve(__dirname, "..", "ai", "components", "OnDeviceModelManagerCard.tsx"),
      path.resolve(__dirname, "..", "ai", "components", "OnDeviceModelOptionRow.tsx"),
      path.resolve(__dirname, "..", "ai", "hooks", "useOnDeviceModelManager.ts"),
      path.resolve(__dirname, "..", "ai", "services", "localModelDownloader.ts"),
      path.resolve(__dirname, "..", "screens", "settings", "SettingsScreen.tsx"),
    ];

    for (const filePath of filesToAudit) {
      const content = fs.readFileSync(filePath, "utf8");
      const lines = content.split("\n").length;
      if (filePath.endsWith(".tsx")) {
        expect(lines).toBeLessThan(500);
      }
      expect(content).not.toContain("supabase.from(");
      expect(emojiRe.test(content)).toBe(false);
    }
  });
});
