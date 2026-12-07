import React, { useState } from "react";
import {
    View,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
} from "react-native";
import { Check, Edit2, Sparkles, X } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { AppBadge } from "../../components/ui/AppBadge";

export interface AccountDraft {
    type: "create_account";
    name: string;
    account_type: string;
    balance: number;
    confidence: number;
    needsConfirmation: boolean;
}

interface Props {
    draft: AccountDraft;
    onConfirm: (updatedDraft: AccountDraft) => Promise<void>;
    onCancel: () => void;
}

export const AccountDraftCard = ({ draft, onConfirm, onCancel }: Props) => {
    const { colors, spacing, radius } = useAppTheme();
    const [isEditing, setIsEditing] = useState(false);
    const [isSubmitting, setIsLoading] = useState(false);

    const [name, setName] = useState(draft.name);
    const [accountType, setAccountType] = useState(draft.account_type || "bank");
    const [balance, setBalance] = useState(draft.balance.toString());

    const handleConfirm = async () => {
        setIsLoading(true);
        try {
            const parsedBalance = parseFloat(balance);
            if (isNaN(parsedBalance)) {
                alert("Please enter a valid balance");
                setIsLoading(false);
                return;
            }
            await onConfirm({
                ...draft,
                name,
                account_type: accountType,
                balance: parsedBalance,
            });
        } catch (err) {
            console.error("Error confirming draft account:", err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AppCard
            variant="elevated"
            style={[styles.card, { borderColor: colors.primary }]}
        >
            <View style={styles.header}>
                <Sparkles size={16} color={colors.primary} />
                <AppText
                    variant="caption"
                    weight="bold"
                    color="primary"
                    style={{ marginLeft: spacing.xs, textTransform: "uppercase" }}
                >
                    AI Generated Account Draft
                </AppText>
            </View>
            {isEditing ? (
                <View style={styles.formContainer}>
                    <View style={styles.fieldRow}>
                        <AppText
                            variant="caption"
                            color="textSecondary"
                            style={styles.fieldLabel}
                        >
                            Account Name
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
                                    paddingHorizontal: spacing.sm,
                                    paddingVertical: spacing.xs,
                                },
                            ]}
                        />
                    </View>

                    <View style={styles.fieldRow}>
                        <AppText
                            variant="caption"
                            color="textSecondary"
                            style={styles.fieldLabel}
                        >
                            Account Type
                        </AppText>
                        <TextInput
                            value={accountType}
                            onChangeText={setAccountType}
                            placeholder="e.g. bank, credit_card, cash"
                            style={[
                                styles.input,
                                {
                                    color: colors.textPrimary,
                                    borderColor: colors.border,
                                    borderRadius: radius.md,
                                    backgroundColor: colors.background,
                                    paddingHorizontal: spacing.sm,
                                    paddingVertical: spacing.xs,
                                },
                            ]}
                        />
                    </View>

                    <View style={styles.fieldRow}>
                        <AppText
                            variant="caption"
                            color="textSecondary"
                            style={styles.fieldLabel}
                        >
                            Initial Balance (£)
                        </AppText>
                        <TextInput
                            value={balance}
                            onChangeText={setBalance}
                            keyboardType="numeric"
                            style={[
                                styles.input,
                                {
                                    color: colors.textPrimary,
                                    borderColor: colors.border,
                                    borderRadius: radius.md,
                                    backgroundColor: colors.background,
                                    paddingHorizontal: spacing.sm,
                                    paddingVertical: spacing.xs,
                                },
                            ]}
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
                            <AppText
                                variant="body"
                                weight="semibold"
                                style={{ marginTop: 2 }}
                            >
                                🏦 {name || "Unnamed Account"}
                            </AppText>
                        </View>
                        <View style={{ alignItems: "flex-end" }}>
                            <AppText variant="caption" color="textSecondary">
                                INITIAL BALANCE
                            </AppText>
                            <AppText
                                variant="body"
                                weight="bold"
                                style={{
                                    color: colors.textPrimary,
                                    marginTop: 2,
                                }}
                            >
                                £{parseFloat(balance || "0").toFixed(2)}
                            </AppText>
                        </View>
                    </View>

                    <View style={styles.metaRow}>
                        <View>
                            <AppText variant="caption" color="textSecondary">
                                ACCOUNT TYPE
                            </AppText>
                            <View
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    marginTop: 4,
                                }}
                            >
                                <AppBadge
                                    label={accountType || "bank"}
                                    variant="neutral"
                                />
                            </View>
                        </View>
                    </View>
                </View>
            )}

            <View style={[styles.actions, { borderTopColor: colors.border }]}>
                <TouchableOpacity
                    onPress={onCancel}
                    style={[styles.btn, styles.btnCancel]}
                    disabled={isSubmitting}
                >
                    <X size={16} color="#ef4444" />
                    <AppText
                        variant="caption"
                        weight="semibold"
                        style={{ color: "#ef4444", marginLeft: spacing.xs }}
                    >
                        Cancel
                    </AppText>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={() => setIsEditing(!isEditing)}
                    style={[styles.btn, styles.btnEdit]}
                    disabled={isSubmitting}
                >
                    <Edit2 size={16} color={colors.textSecondary} />
                    <AppText
                        variant="caption"
                        weight="semibold"
                        style={{ color: colors.textSecondary, marginLeft: spacing.xs }}
                    >
                        {isEditing ? "Done" : "Edit"}
                    </AppText>
                </TouchableOpacity>

                <TouchableOpacity
                    onPress={handleConfirm}
                    style={[
                        styles.btn,
                        styles.btnConfirm,
                        { backgroundColor: colors.primary },
                    ]}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <>
                            <Check size={16} color="#fff" />
                            <AppText
                                variant="caption"
                                weight="semibold"
                                style={{ color: "#fff", marginLeft: spacing.xs }}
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
    },
    header: {
        flexDirection: "row",
        alignItems: "center",
        marginBottom: 10,
    },
    detailsContainer: {
        marginBottom: 12,
    },
    formContainer: {
        marginBottom: 12,
        gap: 10,
    },
    fieldRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
    },
    fieldLabel: {
        fontWeight: "600",
        width: "30%",
    },
    input: {
        width: "65%",
        borderWidth: 1,
        height: 36,
        fontSize: 13,
    },
    receiptRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 10,
    },
    metaRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: 4,
    },
    actions: {
        flexDirection: "row",
        justifyContent: "flex-end",
        gap: 8,
        borderTopWidth: 1,
        paddingTop: 10,
    },
    btn: {
        flexDirection: "row",
        alignItems: "center",
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 6,
    },
    btnCancel: {
        backgroundColor: "#fef2f2",
    },
    btnEdit: {
        backgroundColor: "#f1f5f9",
    },
    btnConfirm: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 1.5,
        elevation: 1,
    },
});
