import { useRef, useState } from "react";
import { Alert, Linking } from "react-native";
import type { InstalledLocalModel } from "../services/localAiModule";
import {
  createResumableModelDownload,
  deleteInstalledLocalModel,
  formatBytesHuman,
  importLocalModelFromDevice,
  type ActiveModelDownloadHandle,
  type DownloadableLocalModelSpec,
  type LocalModelDownloadProgress,
} from "../services/localModelDownloader";
import type { ModelDownloadUiState } from "../components/OnDeviceModelOptionRow";

export function useOnDeviceModelManager(
  onModelsChanged: () => Promise<void>,
) {
  const [downloadState, setDownloadState] =
    useState<ModelDownloadUiState | null>(null);
  const [importing, setImporting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const activeHandleRef = useRef<ActiveModelDownloadHandle | null>(null);
  const pausedIntentRef = useRef(false);

  const handleProgress = (progress: LocalModelDownloadProgress) => {
    setDownloadState((prev) =>
      prev && prev.modelKey === progress.modelKey
        ? {
            ...prev,
            bytesWritten: progress.bytesWritten,
            totalBytesExpected: progress.totalBytesExpected,
            progressRatio: progress.progressRatio,
          }
        : prev,
    );
  };

  const startDownload = async (spec: DownloadableLocalModelSpec) => {
    if (downloadState) return;
    setErrorMessage(null);
    setStatusMessage(null);
    pausedIntentRef.current = false;

    setDownloadState({
      modelKey: spec.key,
      status: "downloading",
      bytesWritten: 0,
      totalBytesExpected: spec.approximateSizeBytes,
      progressRatio: 0,
    });

    try {
      const handle = await createResumableModelDownload(spec, handleProgress);
      activeHandleRef.current = handle;
      const installed = await handle.start();
      activeHandleRef.current = null;
      setDownloadState(null);
      setStatusMessage(
        `${spec.label} downloaded and verified (${formatBytesHuman(installed.sizeBytes)}).`,
      );
      await onModelsChanged();
    } catch (error) {
      if (pausedIntentRef.current) return;
      activeHandleRef.current = null;
      setDownloadState(null);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "We couldn't finish downloading this model. Try again on Wi-Fi or use Open Model Page.",
      );
    }
  };

  const pauseDownload = async () => {
    const handle = activeHandleRef.current;
    if (!handle) return;
    pausedIntentRef.current = true;
    try {
      await handle.pause();
      setDownloadState((prev) =>
        prev ? { ...prev, status: "paused" } : null,
      );
    } catch {
      pausedIntentRef.current = false;
    }
  };

  const resumeDownload = async () => {
    const handle = activeHandleRef.current;
    if (!handle || !downloadState) return;
    pausedIntentRef.current = false;
    setErrorMessage(null);
    setDownloadState((prev) =>
      prev ? { ...prev, status: "downloading" } : null,
    );
    try {
      const installed = await handle.resume();
      activeHandleRef.current = null;
      setDownloadState(null);
      setStatusMessage(
        `Model downloaded and verified (${formatBytesHuman(installed.sizeBytes)}).`,
      );
      await onModelsChanged();
    } catch (error) {
      if (pausedIntentRef.current) return;
      activeHandleRef.current = null;
      setDownloadState(null);
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Download stopped before finishing. Please try again.",
      );
    }
  };

  const cancelDownload = async () => {
    const handle = activeHandleRef.current;
    pausedIntentRef.current = true;
    activeHandleRef.current = null;
    setDownloadState(null);
    if (handle) {
      await handle.cancel();
    }
    setStatusMessage("Download cancelled and temporary files cleared.");
  };

  const openModelPage = async (url: string) => {
    setErrorMessage(null);
    try {
      await Linking.openURL(url);
    } catch {
      setErrorMessage(
        "We couldn't open your browser right now. Please open Hugging Face in Chrome manually.",
      );
    }
  };

  const importFile = async () => {
    if (importing || downloadState) return;
    setImporting(true);
    setErrorMessage(null);
    setStatusMessage(null);
    try {
      const result = await importLocalModelFromDevice();
      if (!result.canceled && result.model) {
        setStatusMessage(
          `Imported ${result.model.fileName} (${formatBytesHuman(result.model.sizeBytes)}).`,
        );
        await onModelsChanged();
      }
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "We couldn't import that file. Make sure it is a .litertlm or .task model.",
      );
    } finally {
      setImporting(false);
    }
  };

  const confirmDelete = (model: InstalledLocalModel) => {
    Alert.alert(
      "Remove local model",
      `Delete ${model.fileName} to free up ${formatBytesHuman(model.sizeBytes)} of phone storage?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            setErrorMessage(null);
            try {
              await deleteInstalledLocalModel(model.fileName);
              setStatusMessage(
                `Removed ${model.fileName} and freed ${formatBytesHuman(model.sizeBytes)}.`,
              );
              await onModelsChanged();
            } catch (error) {
              setErrorMessage(
                error instanceof Error
                  ? error.message
                  : "We couldn't delete that model file right now.",
              );
            }
          },
        },
      ],
    );
  };

  return {
    downloadState,
    importing,
    statusMessage,
    errorMessage,
    startDownload,
    pauseDownload,
    resumeDownload,
    cancelDownload,
    openModelPage,
    importFile,
    confirmDelete,
  };
}
