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
import { Check, Edit2, Landmark, Sparkles, X } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { AppBadge } from "../../components/ui/AppBadge";
import { AiActionDraft } from "../types/ai";

export interface AccountDraft extends AiActionDraft {
  type: "create_account";
  name: string;
  account_type: string;
  balance: number;
  confidence: number;
  needsConfirmation: boolean;
}

interface Props {
  draft: AiActionDraft;
  onConfirm: (updatedDraft: AiActionDraft) => Promise<void>;
  onCancel: () => void;
}

function deriveAccountDefaultsForType(rawType: string): {
  accountPurpose: string;
  includedInSafeToSpend: boolean;
} {
  const normalized = rawType.trim().toLowerCase();
  if (normalized === "credit_card" || normalized === "credit card") {
    return { accountPurpose: "credit_card", includedInSafeToSpend: false };
  }
  if (normalized === "savings" || normalized === "isa") {
    return { accountPurpose: "savings", includedInSafeToSpend: false };
  }
  if (normalized === "investment") {
    return { accountPurpose: "investment", includedInSafeToSpend: false };
  }
  return { accountPurpose: "spending", includedInSafeToSpend: true };
}

export const AccountDraftCard = ({ draft, onConfirm, onCancel }: Props) => {
  const { colors, spacing, radius } = useAppTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [name, setName] = useState(
    draft.name || String(draft.payload?.name ?? ""),
  );
  const initialType =
    draft.account_type || String(draft.payload?.type ?? "bank");
  const initialDefaults = deriveAccountDefaultsForType(initialType);
  const [accountType, setAccountType] = useState(initialType);
  const [accountPurpose, setAccountPurpose] = useState(
    String(
      draft.account_purpose ??
        draft.payload?.account_purpose ??
        initialDefaults.accountPurpose,
    ),
  );
  const [includedInSafeToSpend, setIncludedInSafeToSpend] = useState(
    Boolean(
      draft.included_in_safe_to_spend ??
        draft.payload?.included_in_safe_to_spend ??
        initialDefaults.includedInSafeToSpend,
    ),
  );
  const [balance, setBalance] = useState(
    String(draft.balance ?? draft.payload?.balance ?? 0),
  );
  const [isJoint, setIsJoint] = useState(
    Boolean(draft.is_joint ?? draft.payload?.is_joint ?? false),
  );

  const handleAccountTypeChange = (nextType: string) => {
    setAccountType(nextType);
    const nextDefaults = deriveAccountDefaultsForType(nextType);
    setAccountPurpose(nextDefaults.accountPurpose);
    setIncludedInSafeToSpend(nextDefaults.includedInSafeToSpend);
  };

  const handleConfirm = async () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      Alert.alert("Missing name", "Please enter an account name.");
      return;
    }
    const parsedBalance = parseFloat(balance);
    if (isNaN(parsedBalance)) {
      Alert.alert("Invalid balance", "Please enter a valid starting balance.");
      return;
    }
    const cleanType = accountType.trim() || "bank";

    setIsSubmitting(true);
    try {
      await onConfirm({
        actionType: "create_account",
        domain: draft.domain || "accounts",
        title: draft.title,
        summary: draft.summary,
        riskLevel: "normal",
        needsConfirmation: true,
        payload: {
          ...(draft.payload || {}),
          name: trimmedName,
          type: cleanType,
          balance: parsedBalance,
          is_joint: isJoint,
          account_purpose: accountPurpose,
          included_in_safe_to_spend: includedInSafeToSpend,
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
        <Sparkles size={15} color={colors.primary} />
        <AppText
          variant="caption"
          weight="bold"
          color="primary"
          style={{ marginLeft: spacing.xs, textTransform: "uppercase" }}
        >
          Draft New Account
        </AppText>
      </View>

      {isEditing ? (
        <View style={styles.formContainer}>
          <View style={styles.fieldRow}>
            <AppText variant="caption" color="textSecondary" style={styles.fieldLabel}>
              Name
            </AppText>
            <TextInput
              value={name}
              onChangeText={setName}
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
              Type
            </AppText>
            <TextInput
              value={accountType}
              onChangeText={handleAccountTypeChange}
              placeholder="bank, credit_card, savings"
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

          <View style={styles.fieldRow}>
            <AppText variant="caption" color="textSecondary" style={styles.fieldLabel}>
              Balance (£)
            </AppText>
            <TextInput
              value={balance}
              onChangeText={setBalance}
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

          <View style={styles.switchRow}>
            <AppText variant="caption" color="textSecondary">
              Joint Account (50/50)
            </AppText>
            <Switch
              value={isJoint}
              onValueChange={setIsJoint}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#ffffff"
            />
          </View>
        </View>
      ) : (
        <View style={styles.detailsContainer}>
          <View style={styles.receiptRow}>
            <View style={{ flex: 1 }}>
              <AppText variant="caption" color="textSecondary">
                ACCOUNT NAME
              </AppText>
              <View style={styles.nameRow}>
                <Landmark size={14} color={colors.primary} />
                <AppText
                  variant="body"
                  weight="semibold"
                  style={{ marginLeft: 6 }}
                >
                  {name || "Unnamed Account"}
                </AppText>
              </View>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <AppText variant="caption" color="textSecondary">
                STARTING BALANCE
              </AppText>
              <AppText variant="body" weight="bold" style={{ marginTop: 2 }}>
                £{(parseFloat(balance || "0") || 0).toFixed(2)}
              </AppText>
            </View>
          </View>

          <View style={styles.metaRow}>
            <AppBadge label={accountType || "bank"} variant="neutral" />
            {isJoint ? <AppBadge label="Joint 50/50" variant="success" /> : null}
          </View>
        </View>
      )}

      <View
        style={[
          styles.actions,
          { borderTopColor: colors.border, marginTop: spacing.sm, paddingTop: spacing.sm },
        ]}
      >
        <TouchableOpacity
          onPress={onCancel}
          style={[
            styles.btn,
            styles.outlineBtn,
            { borderColor: colors.danger, borderRadius: radius.md },
          ]}
          disabled={isSubmitting}
        >
          <X size={14} color={colors.danger} />
          <AppText variant="caption" style={{ color: colors.danger, marginLeft: 4 }}>
            Cancel
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setIsEditing((prev) => !prev)}
          style={[
            styles.btn,
            styles.outlineBtn,
            { borderColor: colors.border, borderRadius: radius.md },
          ]}
          disabled={isSubmitting}
        >
          <Edit2 size={14} color={colors.textSecondary} />
          <AppText
            variant="caption"
            style={{ color: colors.textSecondary, marginLeft: 4 }}
          >
            {isEditing ? "Done" : "Edit"}
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={handleConfirm}
          style={[
            styles.btn,
            { backgroundColor: colors.primary, borderRadius: radius.md },
          ]}
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <ActivityIndicator size="small" color="#ffffff" />
          ) : (
            <>
              <Check size={14} color="#ffffff" />
              <AppText
                variant="caption"
                weight="bold"
                style={{ color: "#ffffff", marginLeft: 4 }}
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
    marginBottom: 10,
  },
  detailsContainer: {
    gap: 10,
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
  receiptRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  nameRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 2,
  },
  metaRow: {
    flexDirection: "row",
    gap: 6,
  },
  actions: {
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
