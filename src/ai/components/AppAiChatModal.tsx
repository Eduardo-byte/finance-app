import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity, Modal } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { X, Sparkles } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../../components/ui/AppText";
import { AiChatThread } from "./AiChatThread";
import { AiModelOption, DEFAULT_MODELS } from "../types/ai";

interface AppAiChatModalProps {
  visible: boolean;
  onClose: () => void;
  initialPrompt?: string;
}

export const AppAiChatModal = ({
  visible,
  onClose,
  initialPrompt,
}: AppAiChatModalProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const [activeModel, setActiveModel] = useState<AiModelOption>(
    DEFAULT_MODELS[0],
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      onRequestClose={onClose}
    >
      <SafeAreaView
        style={[styles.container, { backgroundColor: colors.background }]}
      >
        <View
          style={[
            styles.header,
            {
              borderBottomColor: colors.border,
              padding: spacing.md,
              backgroundColor: colors.surface,
            },
          ]}
        >
          <View style={styles.headerTitleRow}>
            <Sparkles
              size={18}
              color={colors.primary}
              style={{ marginRight: spacing.sm }}
            />
            <View>
              <AppText variant="cardTitle" weight="bold">
                Financial Copilot
              </AppText>
              <AppText variant="caption" color="textSecondary">
                Active model: {activeModel.name}
              </AppText>
            </View>
          </View>
          <TouchableOpacity
            onPress={onClose}
            style={[
              styles.closeBtn,
              { backgroundColor: colors.background, borderRadius: radius.full },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Close AI assistant"
          >
            <X size={18} color={colors.textPrimary} />
          </TouchableOpacity>
        </View>

        {visible ? (
          <AiChatThread
            initialPrompt={initialPrompt}
            keyboardVerticalOffset={48}
            parentHandlesBottomInset
            onActiveModelChange={setActiveModel}
          />
        ) : null}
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
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
});
