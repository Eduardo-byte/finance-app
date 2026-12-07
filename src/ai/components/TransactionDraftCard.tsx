import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Check, Edit2, Lock, Users, Sparkles, X } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { AppBadge } from "../../components/ui/AppBadge";
import { AiActionDraft } from "../types/ai";

interface Props {
  draft: AiActionDraft;
  onConfirm: (updatedDraft: AiActionDraft) => Promise<void>;
  onCancel: () => void;
}

const SCOPES: { label: string; value: "household" | "shared" | "private" }[] = [
  { label: "Household", value: "household" },
  { label: "Shared", value: "shared" },
  { label: "Private", value: "private" },
];

export const TransactionDraftCard = ({ draft, onConfirm, onCancel }: Props) => {
  const { colors, spacing, radius } = useAppTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [amount, setAmount] = useState(String(draft.amount ?? 0));
  const [description, setDescription] = useState(
    draft.description || String(draft.payload?.note ?? ""),
  );
  const [categoryName, setCategoryName] = useState(
    draft.categoryName || String(draft.payload?.category_name ?? "Uncategorized"),
  );
  const [date, setDate] = useState(
    draft.date ||
      String(draft.payload?.date ?? new Date().toISOString().split("T")[0]),
  );
  const [scope, setScope] = useState<"private" | "shared" | "household">(
    draft.scope || "household",
  );

  const txType = draft.type || String(draft.payload?.type ?? "expense");

  const handleConfirm = async () => {
    const parsedAmount = parseFloat(amount);
    if (isNaN(parsedAmount) || parsedAmount <= 0) {
      Alert.alert("Invalid amount", "Please enter an amount greater than £0.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onConfirm({
        ...draft,
        actionType: "create_transaction",
        amount: parsedAmount,
        description: description.trim(),
        categoryName: categoryName.trim(),
        date: date.trim(),
        scope,
        payload: {
          ...(draft.payload || {}),
          amount: parsedAmount,
          note: description.trim(),
          category_name: categoryName.trim(),
          date: date.trim(),
          scope,
        },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AppCard
      variant="elevated"
      style={[styles.card, { borderColor: colors.primary }]}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Sparkles size={15} color={colors.primary} />
          <AppText
            variant="caption"
            weight="bold"
            color="primary"
            style={{ marginLeft: spacing.xs, textTransform: "uppercase" }}
          >
            Draft Transaction
          </AppText>
        </View>
        <AppBadge label={txType.replace(/_/g, " ")} variant="neutral" />
      </View>

      {isEditing ? (
        <View style={styles.formContainer}>
          <View style={styles.fieldRow}>
            <AppText variant="caption" color="textSecondary" style={styles.fieldLabel}>
              Amount (£)
            </AppText>
            <TextInput
              value={amount}
              onChangeText={setAmount}
              keyboardType="decimal-pad"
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

          <View style={styles.fieldRow}>
            <AppText variant="caption" color="textSecondary" style={styles.fieldLabel}>
              Description
            </AppText>
            <TextInput
              value={description}
              onChangeText={setDescription}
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

          <View style={styles.fieldRow}>
            <AppText variant="caption" color="textSecondary" style={styles.fieldLabel}>
              Category
            </AppText>
            <TextInput
              value={categoryName}
              onChangeText={setCategoryName}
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

          <View style={styles.fieldRow}>
            <AppText variant="caption" color="textSecondary" style={styles.fieldLabel}>
              Date
            </AppText>
            <TextInput
              value={date}
              onChangeText={setDate}
              placeholder="YYYY-MM-DD"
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

          <View style={styles.scopeSection}>
            <AppText variant="caption" color="textSecondary" style={{ marginBottom: 4 }}>
              Visibility Scope
            </AppText>
            <View style={styles.scopeButtons}>
              {SCOPES.map((item) => {
                const active = scope === item.value;
                return (
                  <TouchableOpacity
                    key={item.value}
                    onPress={() => setScope(item.value)}
                    style={[
                      styles.scopeBtn,
                      {
                        backgroundColor: active
                          ? colors.primary
                          : colors.background,
                        borderColor: active ? colors.primary : colors.border,
                        borderRadius: radius.md,
                      },
                    ]}
                  >
                    {item.value === "private" ? (
                      <Lock
                        size={12}
                        color={active ? "#ffffff" : colors.textSecondary}
                      />
                    ) : (
                      <Users
                        size={12}
                        color={active ? "#ffffff" : colors.textSecondary}
                      />
                    )}
                    <AppText
                      variant="caption"
                      style={{
                        marginLeft: 4,
                        color: active ? "#ffffff" : colors.textSecondary,
                      }}
                    >
                      {item.label}
                    </AppText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.detailsContainer}>
          <View style={styles.receiptRow}>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" color="textSecondary">
                DESCRIPTION
              </AppText>
              <AppText variant="body" weight="semibold" style={{ marginTop: 2 }}>
                {description || "Untitled Transaction"}
              </AppText>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <AppText variant="caption" color="textSecondary">
                AMOUNT
              </AppText>
              <AppText
                variant="body"
                weight="bold"
                style={{
                  color:
                    txType === "income" || txType === "refund"
                      ? colors.success
                      : colors.textPrimary,
                  marginTop: 2,
                }}
              >
                {txType === "income" || txType === "refund" ? "+" : "-"} £
                {(parseFloat(amount) || 0).toFixed(2)}
              </AppText>
            </View>
          </View>

          <View style={styles.metaRow}>
            <AppBadge label={categoryName || "Uncategorized"} variant="neutral" />
            <AppBadge label={date} variant="neutral" />
            <AppBadge
              label={scope === "private" ? "Private" : scope === "shared" ? "Shared" : "Household"}
              variant={scope === "private" ? "danger" : "success"}
            />
          </View>
        </View>
      )}

      <View
        style={[
          styles.actionRow,
          { borderTopColor: colors.border, marginTop: spacing.sm, paddingTop: spacing.sm },
        ]}
      >
        <TouchableOpacity
          onPress={onCancel}
          disabled={isSubmitting}
          style={[
            styles.btn,
            styles.outlineBtn,
            { borderColor: colors.danger, borderRadius: radius.md },
          ]}
        >
          <X size={14} color={colors.danger} />
          <AppText variant="caption" style={{ marginLeft: 4, color: colors.danger }}>
            Reject
          </AppText>
        </TouchableOpacity>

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
            style={{ marginLeft: 4, color: colors.textSecondary }}
          >
            {isEditing ? "Done" : "Edit"}
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleConfirm}
          disabled={isSubmitting}
          style={[
            styles.btn,
            { backgroundColor: colors.primary, borderRadius: radius.md },
          ]}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <Check size={14} color="#ffffff" />
              <AppText
                variant="caption"
                weight="bold"
                style={{ marginLeft: 4, color: "#ffffff" }}
              >
                Confirm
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
    marginBottom: 10,
  },
  headerLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  formContainer: {
    gap: 8,
  },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  fieldLabel: {
    width: "30%",
  },
  input: {
    borderWidth: 1,
    flex: 1,
    fontSize: 13,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  scopeSection: {
    marginTop: 2,
  },
  scopeButtons: {
    flexDirection: "row",
    gap: 6,
  },
  scopeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    paddingVertical: 6,
    paddingHorizontal: 8,
    flex: 1,
  },
  detailsContainer: {
    gap: 10,
  },
  receiptRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  metaRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTopWidth: 1,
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
});
