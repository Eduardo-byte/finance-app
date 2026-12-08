import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Switch,
  Alert,
} from "react-native";
import {
  Check,
  Edit2,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { AppBadge } from "../../components/ui/AppBadge";
import { AiActionDraft, AiDraftEditableField } from "../types/ai";

interface UniversalActionDraftCardProps {
  draft: AiActionDraft;
  onConfirm: (updatedDraft: AiActionDraft) => Promise<void>;
  onCancel: () => void;
}

export const UniversalActionDraftCard = ({
  draft,
  onConfirm,
  onCancel,
}: UniversalActionDraftCardProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const isDestructive = draft.riskLevel === "destructive";
  const fields: AiDraftEditableField[] = Array.isArray(draft.editableFields)
    ? draft.editableFields
    : [];

  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [values, setValues] = useState<Record<string, unknown>>(() => {
    const initial: Record<string, unknown> = { ...(draft.payload || {}) };
    for (const field of fields) {
      if (initial[field.key] === undefined) {
        initial[field.key] = field.value;
      }
    }
    return initial;
  });

  const handleFieldChange = (key: string, nextValue: unknown) => {
    setValues((prev) => ({ ...prev, [key]: nextValue }));
  };

  const handleConfirm = async () => {
    const mergedPayload: Record<string, unknown> = {
      ...(draft.payload || {}),
    };

    for (const field of fields) {
      const raw = values[field.key];
      if (field.fieldType === "number") {
        const rawText = String(raw ?? "").trim();
        const parsed =
          typeof raw === "number" ? raw : parseFloat(rawText);
        if (field.required && (isNaN(parsed) || parsed < 0)) {
          Alert.alert(
            "Check details",
            `Please enter a valid number for ${field.label}.`,
          );
          return;
        }
        if (rawText.length > 0 && isNaN(parsed)) {
          Alert.alert(
            "Check details",
            `Please enter a valid number for ${field.label}.`,
          );
          return;
        }
        if (!isNaN(parsed)) {
          mergedPayload[field.key] = parsed;
        }
      } else if (field.fieldType === "boolean") {
        mergedPayload[field.key] = Boolean(raw);
      } else {
        const strVal = String(raw ?? "").trim();
        if (field.required && !strVal) {
          Alert.alert("Check details", `Please enter ${field.label}.`);
          return;
        }
        mergedPayload[field.key] = strVal;
        if (
          field.key === "category_name" &&
          strVal.toLowerCase() !==
            String(draft.payload?.category_name ?? "")
              .trim()
              .toLowerCase()
        ) {
          delete mergedPayload.category_id;
          delete mergedPayload.categoryId;
        }
      }
    }

    setIsSubmitting(true);
    try {
      await onConfirm({
        ...draft,
        payload: mergedPayload,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isConvertAction = draft.actionType === "convert_scenario";
  const accentColor = isDestructive ? colors.danger : colors.primary;
  const domainLabel = (draft.domain || "action").replace(/_/g, " ");

  return (
    <AppCard
      variant="elevated"
      style={[
        styles.card,
        {
          borderColor: accentColor,
          backgroundColor: colors.surface,
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          {isDestructive ? (
            <ShieldAlert size={16} color={colors.danger} />
          ) : (
            <Sparkles size={16} color={colors.primary} />
          )}
          <AppText
            variant="caption"
            weight="bold"
            style={[
              styles.headerTitle,
              { color: accentColor, marginLeft: spacing.xs },
            ]}
          >
            {isDestructive ? "Confirm Destructive Action" : "Review Draft Action"}
          </AppText>
        </View>
        <AppBadge
          label={domainLabel}
          variant={isDestructive ? "danger" : "neutral"}
        />
      </View>

      <AppText variant="body" weight="bold" style={styles.titleText}>
        {draft.title || "Confirm Action"}
      </AppText>

      <AppText
        variant="caption"
        color="textSecondary"
        style={styles.summaryText}
      >
        {draft.summary || "Review the details below before confirming."}
      </AppText>

      {isEditing && fields.length > 0 ? (
        <View style={styles.formContainer}>
          {fields.map((field) => {
            const currentVal = values[field.key];
            if (field.fieldType === "boolean") {
              return (
                <View key={field.key} style={styles.switchRow}>
                  <AppText variant="caption" color="textSecondary">
                    {field.label}
                  </AppText>
                  <Switch
                    value={Boolean(currentVal)}
                    onValueChange={(next) => handleFieldChange(field.key, next)}
                    trackColor={{ false: colors.border, true: colors.primary }}
                    thumbColor="#ffffff"
                  />
                </View>
              );
            }

            if (
              field.fieldType === "select" &&
              Array.isArray(field.options) &&
              field.options.length > 0
            ) {
              return (
                <View key={field.key} style={styles.selectBlock}>
                  <AppText
                    variant="caption"
                    color="textSecondary"
                    style={styles.selectLabel}
                  >
                    {field.label}
                  </AppText>
                  <View style={styles.selectRow}>
                    {field.options.map((opt) => {
                      const active = String(currentVal ?? "") === opt.value;
                      return (
                        <TouchableOpacity
                          key={opt.value}
                          onPress={() => handleFieldChange(field.key, opt.value)}
                          style={[
                            styles.selectPill,
                            {
                              backgroundColor: active
                                ? colors.primary
                                : colors.surfaceMuted,
                              borderColor: active
                                ? colors.primary
                                : colors.border,
                              borderRadius: radius.md,
                            },
                          ]}
                        >
                          <AppText
                            variant="caption"
                            weight={active ? "bold" : "medium"}
                            style={{
                              color: active ? "#ffffff" : colors.textSecondary,
                            }}
                          >
                            {opt.label}
                          </AppText>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </View>
              );
            }

            return (
              <View key={field.key} style={styles.fieldRow}>
                <AppText
                  variant="caption"
                  color="textSecondary"
                  style={styles.fieldLabel}
                >
                  {field.label}
                </AppText>
                <TextInput
                  value={currentVal === undefined || currentVal === null ? "" : String(currentVal)}
                  onChangeText={(text) => handleFieldChange(field.key, text)}
                  keyboardType={
                    field.fieldType === "number" ? "decimal-pad" : "default"
                  }
                  placeholder={field.fieldType === "date" ? "YYYY-MM-DD" : ""}
                  placeholderTextColor={colors.textSecondary}
                  style={[
                    styles.input,
                    {
                      color: colors.textPrimary,
                      borderColor: colors.border,
                      borderRadius: radius.md,
                      backgroundColor: colors.background,
                    },
                  ]}
                />
              </View>
            );
          })}
        </View>
      ) : null}

      <View
        style={[
          styles.actionRow,
          { borderTopColor: colors.border, marginTop: spacing.sm },
        ]}
      >
        <TouchableOpacity
          onPress={onCancel}
          disabled={isSubmitting}
          style={[
            styles.btn,
            styles.outlineBtn,
            { borderColor: colors.border, borderRadius: radius.md },
          ]}
        >
          <X size={14} color={colors.textSecondary} />
          <AppText
            variant="caption"
            weight="semibold"
            color="textSecondary"
            style={styles.btnText}
          >
            Cancel
          </AppText>
        </TouchableOpacity>

        {!isDestructive && fields.length > 0 ? (
          <TouchableOpacity
            onPress={() => setIsEditing((prev) => !prev)}
            disabled={isSubmitting}
            style={[
              styles.btn,
              styles.outlineBtn,
              { borderColor: colors.border, borderRadius: radius.md },
            ]}
          >
            <Edit2 size={14} color={colors.textSecondary} />
            <AppText
              variant="caption"
              weight="semibold"
              color="textSecondary"
              style={styles.btnText}
            >
              {isEditing ? "Done" : "Edit"}
            </AppText>
          </TouchableOpacity>
        ) : null}

        <TouchableOpacity
          onPress={handleConfirm}
          disabled={isSubmitting}
          style={[
            styles.btn,
            {
              backgroundColor: accentColor,
              borderRadius: radius.md,
            },
          ]}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              {isDestructive && !isConvertAction ? (
                <Trash2 size={14} color="#ffffff" />
              ) : (
                <Check size={14} color="#ffffff" />
              )}
              <AppText
                variant="caption"
                weight="bold"
                style={[styles.btnText, { color: "#ffffff" }]}
              >
                {isConvertAction
                  ? "Confirm Conversion"
                  : isDestructive
                    ? "Confirm Delete"
                    : "Confirm"}
              </AppText>
            </>
          )}
        </TouchableOpacity>
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1.5,
    marginVertical: 8,
    padding: 12,
    width: "100%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  headerTitle: {
    textTransform: "uppercase",
  },
  titleText: {
    marginBottom: 4,
  },
  summaryText: {
    lineHeight: 18,
    marginBottom: 6,
  },
  formContainer: {
    marginTop: 8,
    gap: 8,
  },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  fieldLabel: {
    width: "36%",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    fontSize: 13,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectBlock: {
    gap: 4,
  },
  selectLabel: {
    marginBottom: 2,
  },
  selectRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  selectPill: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
    paddingTop: 10,
    gap: 8,
  },
  btn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    flex: 1,
  },
  outlineBtn: {
    borderWidth: 1,
  },
  btnText: {
    marginLeft: 5,
  },
});
