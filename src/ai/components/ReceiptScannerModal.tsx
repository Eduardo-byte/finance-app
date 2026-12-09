import React, { useEffect, useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Receipt, ShieldCheck, X } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../../components/ui/AppText";
import { AppCard } from "../../components/ui/AppCard";
import { AppButton } from "../../components/ui/AppButton";
import { useSettingsStore } from "../../store/useSettingsStore";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import {
  AiChatService,
  type ScanReceiptResponsePayload,
} from "../services/aiChat";
import {
  describeReceiptVisionRouting,
  pickReceiptImage,
  scanReceiptHybrid,
  type PickedReceiptImage,
} from "../services/receiptScanner";
import {
  LocalAiModuleService,
  type LocalAiDeviceCapabilities,
} from "../services/localAiModule";
import type { AiActionDraft } from "../types/ai";
import { ReceiptCaptureOptions } from "./ReceiptCaptureOptions";
import { TransactionDraftCard } from "./TransactionDraftCard";

interface ReceiptScannerModalProps {
  visible: boolean;
  mode: "transactions" | "chat";
  selectedProvider?: string;
  selectedModel?: string;
  onClose: () => void;
  onSaved?: () => void;
  onScannedInChat?: (result: ScanReceiptResponsePayload) => void;
}

export const ReceiptScannerModal = ({
  visible,
  mode,
  selectedProvider = "auto",
  selectedModel = "default",
  onClose,
  onSaved,
  onScannedInChat,
}: ReceiptScannerModalProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const aiProviderOrder = useSettingsStore((s) => s.aiProviderOrder);
  const aiLocalOnly = useSettingsStore((s) => s.aiLocalOnly);
  const aiTierModels = useSettingsStore((s) => s.aiTierModels);
  const triggerRefresh = useFinanceRefreshStore((s) => s.triggerRefresh);

  const [capabilities, setCapabilities] =
    useState<LocalAiDeviceCapabilities | null>(null);
  const [selectedImage, setSelectedImage] = useState<PickedReceiptImage | null>(
    null,
  );
  const [note, setNote] = useState("");
  const [isScanning, setIsScanning] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [scanResult, setScanResult] =
    useState<ScanReceiptResponsePayload | null>(null);

  useEffect(() => {
    if (!visible) return;
    let active = true;
    LocalAiModuleService.getCapabilities()
      .then((caps) => {
        if (active) setCapabilities(caps);
      })
      .catch(() => {
        if (active) setCapabilities(null);
      });
    return () => {
      active = false;
    };
  }, [visible]);

  const handleClose = () => {
    setSelectedImage(null);
    setNote("");
    setIsScanning(false);
    setErrorMessage(null);
    setScanResult(null);
    onClose();
  };

  const handlePick = async (source: "camera" | "gallery") => {
    setErrorMessage(null);
    const picked = await pickReceiptImage(source);
    if (picked.canceled) {
      if (picked.message) setErrorMessage(picked.message);
      return;
    }
    if (picked.image) {
      setSelectedImage(picked.image);
      setScanResult(null);
    }
  };

  const handleScan = async () => {
    if (!selectedImage || isScanning) return;
    setIsScanning(true);
    setErrorMessage(null);
    try {
      const result = await scanReceiptHybrid(selectedImage, {
        note: note.trim() || undefined,
        provider: selectedProvider,
        model: selectedModel,
        providerOrder: aiProviderOrder,
        aiLocalOnly,
        aiTierModels,
      });

      if (mode === "chat" && onScannedInChat) {
        onScannedInChat(result);
        handleClose();
        return;
      }

      setScanResult(result);
    } catch (err) {
      const msg =
        err instanceof Error && err.message.trim().length > 0
          ? err.message.trim()
          : "We could not read that receipt right now. Please try again.";
      setErrorMessage(msg);
    } finally {
      setIsScanning(false);
    }
  };

  const handleConfirmDraft = async (updatedDraft: AiActionDraft) => {
    try {
      const receipt = await AiChatService.confirmAction(updatedDraft);
      triggerRefresh(receipt.domain || "transactions");
      onSaved?.();
      handleClose();
    } catch (err) {
      const msg =
        err instanceof Error && err.message.trim().length > 0
          ? err.message.trim()
          : "We could not save this transaction. Please check the details and try again.";
      Alert.alert("Could not save expense", msg);
    }
  };

  const routingSummary = describeReceiptVisionRouting(
    aiProviderOrder,
    aiLocalOnly,
    capabilities,
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={handleClose}
    >
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <View
          style={[
            styles.header,
            {
              backgroundColor: colors.surface,
              borderBottomColor: colors.border,
              paddingHorizontal: spacing.md,
              paddingVertical: spacing.md,
            },
          ]}
        >
          <View style={styles.headerLeft}>
            <Receipt size={20} color={colors.primary} />
            <View style={{ marginLeft: spacing.sm }}>
              <AppText variant="cardTitle" weight="bold">
                Scan Receipt
              </AppText>
              <AppText variant="caption" color="textSecondary">
                Review and edit before anything is saved
              </AppText>
            </View>
          </View>
          <TouchableOpacity
            onPress={handleClose}
            style={[
              styles.closeBtn,
              { backgroundColor: colors.background, borderRadius: radius.full },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Close receipt scanner"
          >
            <X size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        <ScrollView
          contentContainerStyle={[styles.content, { padding: spacing.md }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <AppCard
            variant="muted"
            style={[
              styles.privacyBanner,
              {
                borderColor: colors.border,
                backgroundColor: colors.surfaceMuted,
              },
            ]}
          >
            <ShieldCheck size={16} color={colors.primary} />
            <AppText
              variant="caption"
              color="textSecondary"
              style={styles.privacyText}
            >
              {routingSummary}
            </AppText>
          </AppCard>

          {errorMessage ? (
            <AppCard
              variant="muted"
              style={[
                styles.errorBanner,
                { backgroundColor: "#FEE2E2", borderColor: "#FCA5A5" },
              ]}
            >
              <AppText
                variant="caption"
                style={{ color: "#991B1B", lineHeight: 18 }}
              >
                {errorMessage}
              </AppText>
            </AppCard>
          ) : null}

          <View style={styles.sectionStack}>
            <ReceiptCaptureOptions
              selectedImage={selectedImage}
              isScanning={isScanning}
              onPick={(source) => void handlePick(source)}
            />

            {selectedImage && !scanResult ? (
              <View style={styles.scanControls}>
                <AppText
                  variant="caption"
                  weight="semibold"
                  color="textSecondary"
                  style={{ marginBottom: 6 }}
                >
                  Optional note or couple split hint
                </AppText>
                <TextInput
                  value={note}
                  onChangeText={setNote}
                  placeholder="e.g. Split 50/50 with Monica, or paid on HSBC"
                  placeholderTextColor={colors.textSecondary}
                  editable={!isScanning}
                  style={[
                    styles.noteInput,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.textPrimary,
                      borderRadius: radius.md,
                    },
                  ]}
                  maxLength={240}
                />

                <AppButton
                  title={isScanning ? "Reading Receipt..." : "Scan Receipt"}
                  onPress={() => void handleScan()}
                  isLoading={isScanning}
                  disabled={isScanning}
                  style={{ marginTop: spacing.md }}
                />
              </View>
            ) : null}

            {selectedImage && scanResult ? (
              <View style={styles.resultSection}>
                <AppCard
                  variant="muted"
                  style={[
                    styles.summaryCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <AppText variant="body" style={{ lineHeight: 20 }}>
                    {scanResult.reply}
                  </AppText>
                  <AppText
                    variant="caption"
                    color="textSecondary"
                    style={{ marginTop: 6 }}
                  >
                    Scanned via {scanResult.modelUsed}
                  </AppText>
                </AppCard>

                <TransactionDraftCard
                  draft={scanResult.draft}
                  onConfirm={handleConfirmDraft}
                  onCancel={() => setScanResult(null)}
                />
              </View>
            ) : null}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  closeBtn: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    paddingBottom: 32,
  },
  privacyBanner: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  privacyText: {
    flex: 1,
    marginLeft: 8,
    lineHeight: 18,
  },
  errorBanner: {
    padding: 12,
    borderWidth: 1,
    marginBottom: 14,
  },
  sectionStack: {
    gap: 14,
  },
  scanControls: {
    marginTop: 4,
  },
  noteInput: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    minHeight: 44,
  },
  resultSection: {
    gap: 10,
  },
  summaryCard: {
    borderWidth: 1,
    padding: 12,
  },
});
