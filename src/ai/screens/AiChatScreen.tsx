import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Sparkles, Trash2 } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../../components/ui/AppText";
import { AiChatThread } from "../components/AiChatThread";
import { AiModelOption, DEFAULT_MODELS } from "../types/ai";

export const AiChatScreen = () => {
  const { colors, spacing } = useAppTheme();
  const [activeModel, setActiveModel] = useState<AiModelOption>(
    DEFAULT_MODELS[0],
  );
  const [resetSignal, setResetSignal] = useState(0);

  const handleClearChat = () => {
    Alert.alert(
      "Clear conversation",
      "Are you sure you want to clear this chat thread? Your saved financial records stay untouched.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => setResetSignal((prev) => prev + 1),
        },
      ],
    );
  };

  return (
    <SafeAreaView
      edges={["left", "right"]}
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      <View
        style={[
          styles.header,
          {
            borderBottomColor: colors.border,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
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
          onPress={handleClearChat}
          style={styles.clearBtn}
          accessibilityRole="button"
          accessibilityLabel="Clear conversation"
        >
          <Trash2 size={18} color={colors.danger} />
        </TouchableOpacity>
      </View>

      <AiChatThread
        resetSignal={resetSignal}
        keyboardVerticalOffset={108}
        onActiveModelChange={setActiveModel}
      />
    </SafeAreaView>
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
  clearBtn: {
    padding: 6,
  },
});
