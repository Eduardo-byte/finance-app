import React from "react";
import { Image, StyleSheet, TouchableOpacity, View } from "react-native";
import {
  Camera,
  Image as ImageIcon,
  RefreshCw,
} from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import type { PickedReceiptImage } from "../services/receiptScanner";

interface ReceiptCaptureOptionsProps {
  selectedImage: PickedReceiptImage | null;
  isScanning: boolean;
  onPick: (source: "camera" | "gallery") => void;
}

export const ReceiptCaptureOptions = ({
  selectedImage,
  isScanning,
  onPick,
}: ReceiptCaptureOptionsProps) => {
  const { colors, radius } = useAppTheme();

  if (!selectedImage) {
    return (
      <View style={styles.captureGrid}>
        <TouchableOpacity
          onPress={() => onPick("camera")}
          style={[
            styles.captureOption,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
            },
          ]}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Take receipt photo"
        >
          <View
            style={[
              styles.captureIconWrap,
              { backgroundColor: `${colors.primary}18` },
            ]}
          >
            <Camera size={24} color={colors.primary} />
          </View>
          <AppText variant="body" weight="bold">
            Take Receipt Photo
          </AppText>
          <AppText
            variant="caption"
            color="textSecondary"
            style={styles.captureHint}
          >
            Snap a clear UK till receipt with your camera
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => onPick("gallery")}
          style={[
            styles.captureOption,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderRadius: radius.lg,
            },
          ]}
          activeOpacity={0.8}
          accessibilityRole="button"
          accessibilityLabel="Choose receipt from gallery"
        >
          <View
            style={[
              styles.captureIconWrap,
              { backgroundColor: `${colors.accent}18` },
            ]}
          >
            <ImageIcon size={24} color={colors.accent} />
          </View>
          <AppText variant="body" weight="bold">
            Choose From Gallery
          </AppText>
          <AppText
            variant="caption"
            color="textSecondary"
            style={styles.captureHint}
          >
            Pick a saved receipt photo or screenshot
          </AppText>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <AppCard
      style={[
        styles.previewCard,
        { borderColor: colors.border, backgroundColor: colors.surface },
      ]}
    >
      <Image
        source={{ uri: selectedImage.uri }}
        style={styles.previewImage}
        resizeMode="contain"
        accessibilityLabel="Selected receipt preview"
      />
      <View style={styles.previewActions}>
        <TouchableOpacity
          onPress={() => onPick("camera")}
          style={styles.reselectBtn}
          disabled={isScanning}
          accessibilityRole="button"
          accessibilityLabel="Retake receipt photo"
        >
          <Camera size={14} color={colors.primary} />
          <AppText variant="caption" weight="semibold" color="primary">
            Retake
          </AppText>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => onPick("gallery")}
          style={styles.reselectBtn}
          disabled={isScanning}
          accessibilityRole="button"
          accessibilityLabel="Change receipt photo"
        >
          <RefreshCw size={14} color={colors.textSecondary} />
          <AppText variant="caption" weight="semibold" color="textSecondary">
            Change Photo
          </AppText>
        </TouchableOpacity>
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  captureGrid: {
    gap: 12,
  },
  captureOption: {
    borderWidth: 1,
    padding: 18,
    alignItems: "center",
    minHeight: 132,
    justifyContent: "center",
  },
  captureIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 10,
  },
  captureHint: {
    marginTop: 4,
    textAlign: "center",
  },
  previewCard: {
    borderWidth: 1,
    padding: 12,
  },
  previewImage: {
    width: "100%",
    height: 220,
    borderRadius: 8,
  },
  previewActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 10,
  },
  reselectBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },
});
