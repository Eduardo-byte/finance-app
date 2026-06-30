import React, { useState } from 'react';
import {
    View,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    ActivityIndicator,
} from 'react-native';
import { Check, Edit2, Lock, Users, Sparkles, X } from 'lucide-react-native';
import { useAppTheme } from '../../theme';
import { AppCard } from '../ui/AppCard';
import { AppText } from '../ui/AppText';
import { AppBadge } from '../ui/AppBadge';

interface TransactionDraft {
    amount: number;
    description: string;
    categoryName: string;
    categoryId?: string;
    accountId?: string;
    type: 'income' | 'expense' | 'transfer' | 'saving' | 'debt_payment' | 'refund';
    scope: 'private' | 'shared' | 'household';
    confidence: number;
    needsConfirmation: boolean;
}

interface Props {
    draft: TransactionDraft;
    onConfirm: (updatedDraft: TransactionDraft) => Promise<void>;
    onCancel: () => void;
}

export const TransactionDraftCard = ({ draft, onConfirm, onCancel }: Props) => {
    const { colors, spacing, radius } = useAppTheme();
    const [isEditing, setIsEditing] = useState(false);
    const [isSubmitting, setIsLoading] = useState(false);

    const [amount, setAmount] = useState(draft.amount.toString());
    const [description, setDescription] = useState(draft.description);
    const [categoryName, setCategoryName] = useState(draft.categoryName);
    const [scope, setScope] = useState(draft.scope || 'household');
    const handleConfirm = async () => {
        setIsLoading(true);
        try {
            const parsedAmount = parseFloat(amount);
            if (isNaN(parsedAmount) || parsedAmount <= 0) {
                alert('Please enter a valid amount');
                setIsLoading(false);
                return;
            }
            await onConfirm({
                ...draft,
                amount: parsedAmount,
                description,
                categoryName,
                scope,
            });
        } catch (err) {
            console.error('Error confirming draft:', err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AppCard variant="elevated" style={[styles.card, { borderColor: colors.primary }]}>
            <View style={styles.header}>
                <Sparkles size={16} color={colors.primary} />
                <AppText variant="caption" weight="bold" color="primary" style={{ marginLeft: spacing.xs, textTransform: 'uppercase' }}>
                    AI Generated Draft Receipt
                </AppText>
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
                            keyboardType="numeric"
                            style={[styles.input, {
                                color: colors.textPrimary,
                                borderColor: colors.border,
                                borderRadius: radius.md,
                                backgroundColor: colors.background,
                                paddingHorizontal: spacing.sm,
                                paddingVertical: spacing.xs,
                            }]}
                        />
                    </View>

                    <View style={styles.fieldRow}>
                        <AppText variant="caption" color="textSecondary" style={styles.fieldLabel}>
                            Description
                        </AppText>
                        <TextInput
                            value={description}
                            onChangeText={setDescription}
                            style={[styles.input, {
                                color: colors.textPrimary,
                                borderColor: colors.border,
                                borderRadius: radius.md,
                                backgroundColor: colors.background,
                                paddingHorizontal: spacing.sm,
                                paddingVertical: spacing.xs,
                            }]}
                        />
                    </View>

                    <View style={styles.fieldRow}>
                        <AppText variant="caption" color="textSecondary" style={styles.fieldLabel}>
                            Category
                        </AppText>
                        <TextInput
                            value={categoryName}
                            onChangeText={setCategoryName}
                            style={[styles.input, {
                                color: colors.textPrimary,
                                borderColor: colors.border,
                                borderRadius: radius.md,
                                backgroundColor: colors.background,
                                paddingHorizontal: spacing.sm,
                                paddingVertical: spacing.xs,
                            }]}
                        />
                    </View>
                    <View style={styles.fieldRow}>
                        <AppText variant="caption" color="textSecondary" style={styles.fieldLabel}>
                            Visibility Scope
                        </AppText>
                        <View style={styles.scopeButtons}>
                            <TouchableOpacity
                                onPress={() => setScope('household')}
                                style={[styles.scopeBtn, {
                                    backgroundColor: scope === 'household' ? colors.primary : colors.background,
                                    borderColor: colors.border,
                                    borderTopLeftRadius: radius.md,
                                    borderBottomLeftRadius: radius.md,
                                }]}
                            >
                                <Users size={14} color={scope === 'household' ? '#fff' : colors.textSecondary} />
                                <AppText variant="caption" style={{ marginLeft: spacing.xs, color: scope === 'household' ? '#fff' : colors.textSecondary }}>
                                    Household
                                </AppText>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={() => setScope('private')}
                                style={[styles.scopeBtn, {
                                    backgroundColor: scope === 'private' ? colors.primary : colors.background,
                                    borderColor: colors.border,
                                    borderTopRightRadius: radius.md,
                                    borderBottomRightRadius: radius.md,
                                }]}
                            >
                                <Lock size={14} color={scope === 'private' ? '#fff' : colors.textSecondary} />
                                <AppText variant="caption" style={{ marginLeft: spacing.xs, color: scope === 'private' ? '#fff' : colors.textSecondary }}>
                                    Private
                                </AppText>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            ) : (
                <View style={styles.detailsContainer}>
                    <View style={styles.receiptRow}>
                        <View style={{ flex: 1 }}>
                            <AppText variant="caption" color="textSecondary">
                                NOTE / DESCRIPTION
                            </AppText>
                            <AppText variant="body" weight="semibold" style={{ marginTop: 2 }}>
                                {description || 'Untitled Transaction'}
                            </AppText>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                            <AppText variant="caption" color="textSecondary">
                                AMOUNT
                            </AppText>
                            <AppText variant="body" weight="bold" style={{ color: draft.type === 'income' ? colors.success : colors.textPrimary, marginTop: 2 }}>
                                {draft.type === 'income' ? '+' : '-'} £{parseFloat(amount).toFixed(2)}
                            </AppText>
                        </View>
                    </View>

                    <View style={styles.metaRow}>
                        <View>
                            <AppText variant="caption" color="textSecondary">
                                CATEGORY
                            </AppText>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                                <AppBadge label={categoryName || 'Uncategorized'} variant="neutral" />
                            </View>
                        </View>
                        <View style={{ alignItems: 'flex-end' }}>
                            <AppText variant="caption" color="textSecondary">
                                SCOPE
                            </AppText>
                            <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 4 }}>
                                {scope === 'private' ? (
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Lock size={12} color={colors.textSecondary} style={{ marginRight: 4 }} />
                                        <AppBadge label="Private" variant="danger" />
                                    </View>
                                ) : (
                                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                        <Users size={12} color={colors.textSecondary} style={{ marginRight: 4 }} />
                                        <AppBadge label="Household" variant="success" />
                                    </View>
                                )}
                            </View>
                        </View>
                    </View>
                </View>
            )}
            <View style={[styles.actionRow, { borderTopColor: colors.border, marginTop: spacing.md, paddingTop: spacing.sm }]}>
                {isEditing ? (
                    <>
                        <TouchableOpacity
                            onPress={() => setIsEditing(false)}
                            style={[styles.btn, styles.cancelBtn, { borderColor: colors.border, borderRadius: radius.md }]}
                        >
                            <X size={16} color={colors.textSecondary} />
                            <AppText variant="caption" style={{ marginLeft: spacing.xs, color: colors.textSecondary }}>
                                Done Editing
                            </AppText>
                        </TouchableOpacity>
                    </>
                ) : (
                    <>
                        <TouchableOpacity
                            onPress={onCancel}
                            style={[styles.btn, styles.cancelBtn, { borderColor: colors.danger, borderRadius: radius.md }]}
                        >
                            <X size={16} color={colors.danger} />
                            <AppText variant="caption" style={{ marginLeft: spacing.xs, color: colors.danger }}>
                                Reject
                            </AppText>
                        </TouchableOpacity>

                        <TouchableOpacity
                            onPress={() => setIsEditing(true)}
                            style={[styles.btn, styles.editBtn, { borderColor: colors.border, borderRadius: radius.md }]}
                        >
                            <Edit2 size={14} color={colors.textSecondary} />
                            <AppText variant="caption" style={{ marginLeft: spacing.xs, color: colors.textSecondary }}>
                                Edit Draft
                            </AppText>
                        </TouchableOpacity>
                    </>
                )}

                <TouchableOpacity
                    onPress={handleConfirm}
                    disabled={isSubmitting}
                    style={[styles.btn, styles.confirmBtn, { backgroundColor: colors.primary, borderRadius: radius.md }]}
                >
                    {isSubmitting ? (
                        <ActivityIndicator size="small" color="#fff" />
                    ) : (
                        <>
                            <Check size={16} color="#fff" />
                            <AppText variant="caption" weight="bold" style={{ marginLeft: spacing.xs, color: '#fff' }}>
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
        width: '100%',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    formContainer: {
        marginVertical: 4,
    },
    fieldRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    fieldLabel: {
        width: '30%',
    },
    input: {
        borderWidth: 1,
        flex: 1,
        fontSize: 13,
        padding: 6,
    },
    scopeButtons: {
        flexDirection: 'row',
        flex: 1,
    },
    scopeBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        padding: 6,
        flex: 1,
    },
    detailsContainer: {
        marginVertical: 4,
    },
    receiptRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 12,
    },
    metaRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderTopWidth: 1,
    },
    btn: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        flex: 1,
        marginHorizontal: 4,
    },
    cancelBtn: {
        borderWidth: 1,
    },
    editBtn: {
        borderWidth: 1,
    },
    confirmBtn: {},
});
