import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { AlertCircle, CheckCircle2, Trash2 } from "lucide-react-native";
import { AppText } from "../../components/ui/AppText";
import { useAppTheme } from "../../theme";

export interface ProviderFeedback {
  tone: "success" | "error";
  message: string;
}

export interface AiCredentialProviderRowProps {
  title: string;
  placeholder: string;
  helper: string;
  value: string;
  isSecret: boolean;
  configured: boolean;
  badgeText: string;
  busy: boolean;
  icon: React.ReactNode;
  feedback?: ProviderFeedback;
  onChangeText: (text: string) => void;
  onSave: () => void;
  onTest: () => void;
  onRemove: () => void;
}

export const AiCredentialProviderRow = ({
  title,
  placeholder,
  helper,
  value,
  isSecret,
  configured,
  badgeText,
  busy,
  icon,
  feedback,
  onChangeText,
  onSave,
  onTest,
  onRemove,
}: AiCredentialProviderRowProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const hasDraftOrSaved = value.trim().length > 0 || configured;

  return (
    <View
      style={[
        styles.panel,
        {
          backgroundColor: colors.surfaceMuted,
          borderColor: colors.border,
          borderRadius: radius.md,
          marginTop: spacing.sm,
        },
      ]}
    >
      <View style={styles.panelHeader}>
        <View style={styles.inlineRow}>
          {icon}
          <AppText variant="body" weight="semibold" style={{ marginLeft: 6 }}>
            {title}
          </AppText>
        </View>
        <View
          style={[
            styles.badge,
            {
              backgroundColor: colors.surface,
              borderColor: configured ? colors.primary : colors.border,
            },
          ]}
        >
          <AppText
            variant="caption"
            weight="semibold"
            color={configured ? "primary" : "textSecondary"}
            numberOfLines={1}
          >
            {badgeText}
          </AppText>
        </View>
      </View>

      <AppText
        variant="caption"
        color="textSecondary"
        style={{ marginTop: 4, lineHeight: 16 }}
      >
        {helper}
      </AppText>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondary}
        secureTextEntry={isSecret}
        autoCapitalize="none"
        autoCorrect={false}
        editable={!busy}
        accessibilityLabel={title}
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            color: colors.textPrimary,
            borderRadius: radius.sm,
            marginTop: spacing.xs,
          },
        ]}
      />

      <View style={[styles.actionRow, { marginTop: spacing.xs }]}>
        <TouchableOpacity
          onPress={onSave}
          disabled={busy}
          accessibilityRole="button"
          accessibilityLabel={`Save ${title}`}
          style={[
            styles.actionBtn,
            {
              backgroundColor: colors.primary,
              borderRadius: radius.sm,
              opacity: busy ? 0.6 : 1,
            },
          ]}
        >
          {busy ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <AppText variant="caption" weight="bold" style={{ color: "#fff" }}>
              Save
            </AppText>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          onPress={onTest}
          disabled={busy || !hasDraftOrSaved}
          accessibilityRole="button"
          accessibilityLabel={`Test ${title}`}
          style={[
            styles.actionBtn,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
              borderWidth: 1,
              borderRadius: radius.sm,
              opacity: busy || !hasDraftOrSaved ? 0.5 : 1,
            },
          ]}
        >
          <AppText variant="caption" weight="semibold" color="textPrimary">
            Test Connection
          </AppText>
        </TouchableOpacity>

        {configured ? (
          <TouchableOpacity
            onPress={onRemove}
            disabled={busy}
            accessibilityRole="button"
            accessibilityLabel={`Remove ${title}`}
            style={[
              styles.removeBtn,
              {
                borderColor: colors.danger,
                borderRadius: radius.sm,
              },
            ]}
          >
            <Trash2 size={15} color={colors.danger} />
          </TouchableOpacity>
        ) : null}
      </View>

      {feedback ? (
        <View style={[styles.feedbackRow, { marginTop: spacing.xs }]}>
          {feedback.tone === "success" ? (
            <CheckCircle2 size={14} color={colors.success} />
          ) : (
            <AlertCircle size={14} color={colors.danger} />
          )}
          <AppText
            variant="caption"
            color={feedback.tone === "success" ? "success" : "danger"}
            style={{ flex: 1, marginLeft: 6, lineHeight: 16 }}
          >
            {feedback.message}
          </AppText>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  inlineRow: { flexDirection: "row", alignItems: "center", flexShrink: 1 },
  panel: { borderWidth: 1, padding: 12 },
  panelHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  badge: {
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
    maxWidth: 150,
  },
  input: {
    borderWidth: 1,
    minHeight: 44,
    paddingHorizontal: 10,
    fontSize: 14,
  },
  actionRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  actionBtn: {
    flex: 1,
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  removeBtn: {
    width: 44,
    height: 44,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  feedbackRow: { flexDirection: "row", alignItems: "flex-start" },
});
