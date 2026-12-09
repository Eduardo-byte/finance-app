import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import {
  Download,
  ExternalLink,
  Pause,
  Play,
  Trash2,
  X,
} from "lucide-react-native";
import { AppBadge } from "../../components/ui/AppBadge";
import { AppText } from "../../components/ui/AppText";
import { useAppTheme } from "../../theme";
import type {
  InstalledLocalModel,
  LocalAiRecommendedModel,
} from "../services/localAiModule";
import {
  formatBytesHuman,
  type DownloadableLocalModelSpec,
} from "../services/localModelDownloader";

export interface ModelDownloadUiState {
  modelKey: LocalAiRecommendedModel;
  status: "downloading" | "paused" | "verifying";
  bytesWritten: number;
  totalBytesExpected: number;
  progressRatio: number;
}

interface OnDeviceModelOptionRowProps {
  spec: DownloadableLocalModelSpec;
  installed?: InstalledLocalModel;
  isRecommended: boolean;
  activeProgress: ModelDownloadUiState | null;
  anotherDownloadBusy: boolean;
  onStartDownload: (spec: DownloadableLocalModelSpec) => void;
  onPauseDownload: () => void;
  onResumeDownload: () => void;
  onCancelDownload: () => void;
  onOpenModelPage: (url: string) => void;
  onRequestDelete: (model: InstalledLocalModel) => void;
}

export const OnDeviceModelOptionRow = ({
  spec,
  installed,
  isRecommended,
  activeProgress,
  anotherDownloadBusy,
  onStartDownload,
  onPauseDownload,
  onResumeDownload,
  onCancelDownload,
  onOpenModelPage,
  onRequestDelete,
}: OnDeviceModelOptionRowProps) => {
  const { colors, radius } = useAppTheme();
  const percent = activeProgress
    ? Math.round(activeProgress.progressRatio * 100)
    : 0;

  return (
    <View
      style={[
        styles.modelCard,
        {
          backgroundColor: colors.background,
          borderColor: isRecommended ? colors.primary : colors.border,
          borderRadius: radius.md,
        },
      ]}
    >
      <View style={styles.modelHeader}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <AppText variant="body" weight="bold">
            {spec.label} ({spec.approximateSizeLabel})
          </AppText>
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: 2 }}
          >
            {spec.recommendedFor}
          </AppText>
        </View>
        {installed ? (
          <AppBadge label="Installed" variant="success" />
        ) : isRecommended ? (
          <AppBadge label="Recommended" variant="primary" />
        ) : null}
      </View>

      <AppText
        variant="caption"
        color="textSecondary"
        style={{ marginTop: 6, lineHeight: 17 }}
      >
        {spec.description}
      </AppText>

      {activeProgress ? (
        <View style={styles.progressSection}>
          <View
            style={[
              styles.progressTrack,
              { backgroundColor: colors.surfaceMuted },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  backgroundColor: colors.primary,
                  width: `${Math.max(2, percent)}%`,
                },
              ]}
            />
          </View>
          <AppText variant="caption" color="textSecondary">
            {activeProgress.status === "paused" ? "Paused" : "Downloading"} —{" "}
            {percent}% ({formatBytesHuman(activeProgress.bytesWritten)} of{" "}
            {formatBytesHuman(activeProgress.totalBytesExpected)})
          </AppText>
          <View style={styles.actionRow}>
            <TouchableOpacity
              onPress={
                activeProgress.status === "paused"
                  ? onResumeDownload
                  : onPauseDownload
              }
              style={[
                styles.secondaryBtn,
                { borderColor: colors.border, borderRadius: radius.md },
              ]}
            >
              {activeProgress.status === "paused" ? (
                <Play size={14} color={colors.textPrimary} />
              ) : (
                <Pause size={14} color={colors.textPrimary} />
              )}
              <AppText
                variant="caption"
                weight="semibold"
                style={{ marginLeft: 6 }}
              >
                {activeProgress.status === "paused" ? "Resume" : "Pause"}
              </AppText>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onCancelDownload}
              style={[
                styles.secondaryBtn,
                { borderColor: colors.danger, borderRadius: radius.md },
              ]}
            >
              <X size={14} color={colors.danger} />
              <AppText
                variant="caption"
                weight="semibold"
                color="danger"
                style={{ marginLeft: 6 }}
              >
                Cancel
              </AppText>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.actionRow}>
          {installed ? (
            <TouchableOpacity
              onPress={() => onRequestDelete(installed)}
              style={[
                styles.secondaryBtn,
                { borderColor: colors.danger, borderRadius: radius.md },
              ]}
            >
              <Trash2 size={14} color={colors.danger} />
              <AppText
                variant="caption"
                weight="semibold"
                color="danger"
                style={{ marginLeft: 6 }}
              >
                Delete ({formatBytesHuman(installed.sizeBytes)})
              </AppText>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              disabled={anotherDownloadBusy}
              onPress={() => onStartDownload(spec)}
              style={[
                styles.primaryBtn,
                {
                  backgroundColor: colors.primary,
                  borderRadius: radius.md,
                  opacity: anotherDownloadBusy ? 0.45 : 1,
                },
              ]}
            >
              <Download size={14} color="#ffffff" />
              <AppText
                variant="caption"
                weight="bold"
                style={{ color: "#ffffff", marginLeft: 6 }}
              >
                Download in App
              </AppText>
            </TouchableOpacity>
          )}

          <TouchableOpacity
            onPress={() => onOpenModelPage(spec.modelPageUrl)}
            style={[
              styles.secondaryBtn,
              { borderColor: colors.border, borderRadius: radius.md },
            ]}
          >
            <ExternalLink size={14} color={colors.textPrimary} />
            <AppText
              variant="caption"
              weight="semibold"
              style={{ marginLeft: 6 }}
            >
              Open Model Page
            </AppText>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  modelCard: {
    borderWidth: 1,
    padding: 12,
  },
  modelHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
  },
  progressSection: {
    marginTop: 10,
    gap: 8,
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: 8,
    borderRadius: 999,
  },
  actionRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 10,
  },
  primaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 40,
  },
  secondaryBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    minHeight: 40,
  },
});
