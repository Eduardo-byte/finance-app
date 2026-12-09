import React, { useState } from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Cpu,
  FolderOpen,
  Smartphone,
  Trash2,
} from "lucide-react-native";
import { AppBadge } from "../../components/ui/AppBadge";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { useSettingsStore } from "../../store/useSettingsStore";
import { useAppTheme } from "../../theme";
import { useOnDeviceModelManager } from "../hooks/useOnDeviceModelManager";
import {
  describeOnDeviceRuntimeStatus,
  formatDetectedDeviceHeadline,
  isBuiltInGeminiNanoSupported,
  type InstalledLocalModel,
  type LocalAiDeviceCapabilities,
  type LocalAiRecommendedModel,
} from "../services/localAiModule";
import {
  DOWNLOADABLE_LOCAL_MODELS,
  formatBytesHuman,
  type DownloadableLocalModelSpec,
} from "../services/localModelDownloader";
import { BuiltInAiCoreModelsSection } from "./BuiltInAiCoreModelsSection";
import { OnDeviceModelOptionRow } from "./OnDeviceModelOptionRow";

interface OnDeviceModelManagerCardProps {
  capabilities: LocalAiDeviceCapabilities | null;
  installedModels: InstalledLocalModel[];
  onModelsChanged: () => Promise<void>;
}

export const OnDeviceModelManagerCard = ({
  capabilities,
  installedModels,
  onModelsChanged,
}: OnDeviceModelManagerCardProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const { aiTierModels, isSaving, setAiTierModel } = useSettingsStore();
  const [guideOpen, setGuideOpen] = useState(false);

  const {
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
  } = useOnDeviceModelManager(onModelsChanged);

  const recommendedKey: LocalAiRecommendedModel =
    capabilities?.recommendedModel ?? "gemma-4-e2b";
  const recommendedLabel =
    recommendedKey === "gemma-4-e4b" ? "Gemma 4 E4B" : "Gemma 4 E2B";
  const detectedDeviceName = capabilities?.deviceModel?.trim() || "your phone";
  const builtInGeminiSupported = isBuiltInGeminiNanoSupported(capabilities);
  const aicoreModels = capabilities?.aicoreModels ?? [];

  const findInstalledForSpec = (
    spec: DownloadableLocalModelSpec,
  ): InstalledLocalModel | undefined =>
    installedModels.find(
      (model) =>
        model.fileName.toLowerCase() === spec.fileName.toLowerCase() ||
        model.inferredModelKey === spec.key,
    );

  const curatedFileNames = new Set(
    DOWNLOADABLE_LOCAL_MODELS.map((spec) => spec.fileName.toLowerCase()),
  );
  const customInstalledModels = installedModels.filter(
    (model) =>
      !curatedFileNames.has(model.fileName.toLowerCase()) &&
      model.inferredModelKey === "custom",
  );

  return (
    <AppCard variant="default" style={{ marginBottom: spacing.md }}>
      <View style={styles.titleRow}>
        <Smartphone size={18} color={colors.primary} />
        <AppText
          variant="cardTitle"
          weight="bold"
          style={{ marginLeft: spacing.xs }}
        >
          On-Device Phone AI Models
        </AppText>
      </View>

      <AppText
        variant="caption"
        color="textSecondary"
        style={{ marginTop: 4, marginBottom: spacing.sm, lineHeight: 18 }}
      >
        {capabilities
          ? describeOnDeviceRuntimeStatus(capabilities)
          : "Checking your phone's memory and on-device AI readiness..."}
      </AppText>

      <View
        style={[
          styles.deviceBox,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor: colors.border,
            borderRadius: radius.md,
          },
        ]}
      >
        <View style={styles.titleRow}>
          <Cpu size={15} color={colors.primary} />
          <AppText variant="body" weight="bold" style={{ marginLeft: 6 }}>
            {formatDetectedDeviceHeadline(capabilities)}
          </AppText>
        </View>
        <View style={styles.badgeWrap}>
          <AppBadge
            label={`Best LiteRT-LM match: ${recommendedLabel}`}
            variant="success"
          />
          {builtInGeminiSupported ? (
            <AppBadge label="Built-in Gemini Nano 4 TPU" variant="primary" />
          ) : null}
        </View>
        <AppText
          variant="caption"
          color="textSecondary"
          style={{ lineHeight: 17 }}
        >
          {capabilities?.nativeModuleAvailable
            ? `${recommendedLabel} is the best fit for your ${detectedDeviceName}. Cadence runs models directly inside the app — you do not need Google AI Edge Gallery installed.`
            : `Detected ${detectedDeviceName}. Install the Android app build to measure exact RAM and run models natively without needing Google AI Edge Gallery.`}
        </AppText>
      </View>

      {errorMessage ? (
        <View
          style={[
            styles.bannerBox,
            {
              backgroundColor: colors.surfaceMuted,
              borderColor: colors.danger,
              borderRadius: radius.md,
            },
          ]}
        >
          <AlertCircle size={15} color={colors.danger} />
          <AppText
            variant="caption"
            color="danger"
            style={{ marginLeft: 8, flex: 1, lineHeight: 17 }}
          >
            {errorMessage}
          </AppText>
        </View>
      ) : null}

      {statusMessage ? (
        <View
          style={[
            styles.bannerBox,
            {
              backgroundColor: colors.surfaceMuted,
              borderColor: colors.success,
              borderRadius: radius.md,
            },
          ]}
        >
          <CheckCircle2 size={15} color={colors.success} />
          <AppText
            variant="caption"
            color="success"
            style={{ marginLeft: 8, flex: 1, lineHeight: 17 }}
          >
            {statusMessage}
          </AppText>
        </View>
      ) : null}

      {builtInGeminiSupported ? (
        <BuiltInAiCoreModelsSection
          models={aicoreModels}
          selectedOnDeviceModel={aiTierModels.on_device}
          isSaving={isSaving}
          onSelectModel={(modelId) => setAiTierModel("on_device", modelId)}
        />
      ) : null}

      <View style={styles.modelList}>
        {DOWNLOADABLE_LOCAL_MODELS.map((spec) => (
          <OnDeviceModelOptionRow
            key={spec.key}
            spec={spec}
            installed={findInstalledForSpec(spec)}
            isRecommended={spec.key === recommendedKey}
            activeProgress={
              downloadState?.modelKey === spec.key ? downloadState : null
            }
            anotherDownloadBusy={
              Boolean(downloadState) && downloadState?.modelKey !== spec.key
            }
            onStartDownload={(selected) => void startDownload(selected)}
            onPauseDownload={() => void pauseDownload()}
            onResumeDownload={() => void resumeDownload()}
            onCancelDownload={() => void cancelDownload()}
            onOpenModelPage={(url) => void openModelPage(url)}
            onRequestDelete={confirmDelete}
          />
        ))}
      </View>

      <TouchableOpacity
        disabled={importing || Boolean(downloadState)}
        onPress={() => void importFile()}
        style={[
          styles.importBtn,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor: colors.border,
            borderRadius: radius.md,
            opacity: importing || downloadState ? 0.5 : 1,
          },
        ]}
      >
        <FolderOpen size={16} color={colors.primary} />
        <AppText variant="caption" weight="bold" style={{ marginLeft: 8 }}>
          {importing
            ? "Importing model file..."
            : "Import Downloaded .litertlm File"}
        </AppText>
      </TouchableOpacity>

      {customInstalledModels.length > 0 ? (
        <View style={[styles.customSection, { borderTopColor: colors.border }]}>
          <AppText variant="caption" weight="bold" style={{ marginBottom: 6 }}>
            Custom Imported Models
          </AppText>
          {customInstalledModels.map((model) => (
            <View
              key={model.fileName}
              style={[
                styles.customRow,
                {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                  borderRadius: radius.md,
                },
              ]}
            >
              <View style={{ flex: 1, paddingRight: 8 }}>
                <AppText variant="caption" weight="semibold" numberOfLines={1}>
                  {model.fileName}
                </AppText>
                <AppText variant="caption" color="textSecondary">
                  {formatBytesHuman(model.sizeBytes)}
                </AppText>
              </View>
              <TouchableOpacity
                onPress={() => confirmDelete(model)}
                style={[styles.iconBtn, { borderColor: colors.danger }]}
                accessibilityLabel={`Delete ${model.fileName}`}
              >
                <Trash2 size={14} color={colors.danger} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      ) : null}

      <View style={[styles.guideBox, { borderTopColor: colors.border }]}>
        <TouchableOpacity
          activeOpacity={0.75}
          onPress={() => setGuideOpen((prev) => !prev)}
          style={styles.guideHeader}
        >
          <View style={styles.titleRow}>
            <BookOpen size={15} color={colors.primary} />
            <AppText variant="caption" weight="bold" style={{ marginLeft: 8 }}>
              Step-by-step setup guide
            </AppText>
          </View>
          {guideOpen ? (
            <ChevronUp size={16} color={colors.textSecondary} />
          ) : (
            <ChevronDown size={16} color={colors.textSecondary} />
          )}
        </TouchableOpacity>

        {guideOpen ? (
          <View style={styles.guideSteps}>
            <AppText
              variant="caption"
              color="textSecondary"
              style={styles.guideLine}
            >
              1. On Pixel phones with built-in Gemini Nano 4 TPU, pick a
              built-in TPU model above for 0 GB setup — or tap Download in App
              on Wi-Fi for Gemma 4 E2B (8 GB phones) or Gemma 4 E4B (12+ GB
              phones).
            </AppText>
            <AppText
              variant="caption"
              color="textSecondary"
              style={styles.guideLine}
            >
              2. If a download is gated or interrupted, tap Open Model Page in
              your browser, save the .litertlm file to Downloads, then tap
              Import Downloaded .litertlm File here.
            </AppText>
            <AppText
              variant="caption"
              color="textSecondary"
              style={styles.guideLine}
            >
              3. Choose Phone First in AI Provider Priority above (and switch on
              Local Only if you never want paid cloud fallbacks). Cadence runs
              everything directly inside your Android app build — Google AI Edge
              Gallery is not required.
            </AppText>
          </View>
        ) : null}
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  deviceBox: {
    borderWidth: 1,
    padding: 12,
    marginBottom: 12,
    gap: 8,
  },
  badgeWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  bannerBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    borderWidth: 1,
    padding: 10,
    marginBottom: 10,
  },
  modelList: {
    gap: 10,
    marginBottom: 12,
  },
  importBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    minHeight: 44,
    marginBottom: 12,
  },
  customSection: {
    borderTopWidth: 1,
    paddingTop: 10,
    marginBottom: 12,
    gap: 6,
  },
  customRow: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  iconBtn: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 8,
    minWidth: 36,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  guideBox: {
    borderTopWidth: 1,
    paddingTop: 10,
  },
  guideHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 38,
  },
  guideSteps: {
    marginTop: 8,
    gap: 8,
  },
  guideLine: {
    lineHeight: 18,
  },
});
