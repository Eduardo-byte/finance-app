import React from "react";
import {
  Platform,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Camera, Send } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../../theme";

interface AiChatInputDockProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  onOpenReceiptScanner: () => void;
  isLoading: boolean;
  needsBottomInsetGuard?: boolean;
}

export const AiChatInputDock = ({
  value,
  onChangeText,
  onSend,
  onOpenReceiptScanner,
  isLoading,
  needsBottomInsetGuard = false,
}: AiChatInputDockProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const insets = useSafeAreaInsets();
  const canSend = value.trim().length > 0 && !isLoading;
  const dockPaddingBottom = needsBottomInsetGuard
    ? Math.max(Platform.OS === "ios" ? 16 : 12, insets.bottom + 8)
    : Platform.OS === "ios"
      ? 16
      : 12;

  return (
    <View
      style={[
        styles.inputDock,
        {
          borderTopColor: colors.border,
          padding: spacing.md,
          paddingBottom: dockPaddingBottom,
          backgroundColor: colors.surface,
        },
      ]}
    >
      <TouchableOpacity
        onPress={onOpenReceiptScanner}
        disabled={isLoading}
        style={[
          styles.cameraBtn,
          {
            backgroundColor: colors.background,
            borderColor: colors.border,
            borderRadius: radius.full,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel="Scan receipt photo"
      >
        <Camera size={18} color={colors.primary} />
      </TouchableOpacity>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Ask about your money, create a budget, or run a simulation..."
        placeholderTextColor={colors.textSecondary}
        style={[
          styles.input,
          {
            backgroundColor: colors.background,
            borderColor: colors.border,
            color: colors.textPrimary,
            borderRadius: radius.lg,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
          },
        ]}
        multiline
        maxLength={500}
      />
      <TouchableOpacity
        onPress={onSend}
        disabled={!canSend}
        style={[
          styles.sendBtn,
          {
            backgroundColor: canSend ? colors.primary : colors.border,
            borderRadius: radius.full,
          },
        ]}
        accessibilityRole="button"
        accessibilityLabel="Send message"
      >
        <Send size={18} color="#ffffff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  inputDock: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderTopWidth: 1,
    paddingBottom: Platform.OS === "ios" ? 16 : 12,
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    borderWidth: 1,
    fontSize: 15,
  },
  sendBtn: {
    width: 46,
    height: 46,
    marginLeft: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraBtn: {
    width: 44,
    height: 44,
    marginRight: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
