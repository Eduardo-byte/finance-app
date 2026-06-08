import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert, Modal } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../services/supabase';
import { Heart, Wallet, ShieldCheck, Award, Plus, Share2, Trash2, PlusCircle, Coins, Shield, Users, Edit2 } from 'lucide-react-native';
import { useAppTheme } from '../theme';
import { callEdgeFunction } from '../services/api';

// UI Components
import { AppScreen } from '../components/ui/AppScreen';
import { AppCard } from '../components/ui/AppCard';
import { AppText } from '../components/ui/AppText';
import { AppButton } from '../components/ui/AppButton';
import { AppIconButton } from '../components/ui/AppIconButton';
import { AppBadge } from '../components/ui/AppBadge';
import { AppProgressBar } from '../components/ui/AppProgressBar';
import { AppSectionHeader } from '../components/ui/AppSectionHeader';
import { AmountText } from '../components/ui/AmountText';
import { EmptyState } from '../components/ui/EmptyState';
import { ListRow } from '../components/ui/ListRow';
import { Input } from '../components/ui/Input';
import { PageAiInsight } from '../components/ui/PageAiInsight';
import { AiHeaderButton } from '../components/ui/AiHeaderButton';

export const TogetherScreen = () => {
    const { colors, spacing, radius } = useAppTheme();
    const [refreshing, setRefreshing] = useState(false);
    const [currentUserId, setCurrentUserId] = useState<string | null>(null);
    const [partnerEmail, setPartnerEmail] = useState<string | null>(null);
    const [sharedBalance, setSharedBalance] = useState(0);
    const [myPaid, setMyPaid] = useState(0);
    const [partnerPaid, setPartnerPaid] = useState(0);
    const [hiddenCount, setHiddenCount] = useState(0);
    const [sharedGoals, setSharedGoals] = useState<any[]>([]);

    // Bank Accounts States
    const [accounts, setAccounts] = useState<any[]>([]);
    const [isAccModalVisible, setIsAccModalVisible] = useState(false);
    const [editingAccount, setEditingAccount] = useState<any | null>(null);
    const [accName, setAccName] = useState('');
    const [accType, setAccType] = useState('bank');
    const [accBalance, setAccBalance] = useState('');
    const [isAccLoading, setIsAccLoading] = useState(false);

    // Sharing (Workspace Link) State
    const [isShareModalVisible, setIsShareModalVisible] = useState(false);
    const [selectedAccountForShare, setSelectedAccountForShare] = useState<any>(null);
    const [shareEmail, setShareEmail] = useState('');
    const [isSharing, setIsSharing] = useState(false);

    // Dynamic Goal Creator States
    const [isGoalModalVisible, setIsGoalModalVisible] = useState(false);
    const [editingGoal, setEditingGoal] = useState<any | null>(null);
    const [newGoalName, setNewGoalName] = useState('');
    const [newGoalTarget, setNewGoalTarget] = useState('');
    const [newGoalCurrent, setNewGoalCurrent] = useState('0');
    const [newGoalColor, setNewGoalColor] = useState('#10b981');
    const [newGoalIsShared, setNewGoalIsShared] = useState(true);
    const [isSavingGoal, setIsSavingGoal] = useState(false);

    // Savings Pot Contribution States
    const [isContributeModalVisible, setIsContributeModalVisible] = useState(false);
    const [selectedGoalForContribute, setSelectedGoalForContribute] = useState<any | null>(null);
    const [contributionAmount, setContributionAmount] = useState('');
    const [isContributing, setIsContributing] = useState(false);

    // Pending Invitation State
    const [sentPendingShare, setSentPendingShare] = useState<any | null>(null);

    const fetchTogetherData = useCallback(async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;

            setCurrentUserId(user.id);

            // 1.5 Fetch pending sent shares
            const { data: pendingSent } = await supabase
                .from('profile_shares')
                .select('*')
                .eq('sharer_id', user.id)
                .eq('status', 'pending');

            if (pendingSent && pendingSent.length > 0) {
                setSentPendingShare(pendingSent[0]);
            } else {
                setSentPendingShare(null);
            }

            // 1. Fetch partner relationship
            const { data: sentShares } = await supabase
                .from('profile_shares')
                .select('*')
                .eq('sharer_id', user.id)
                .eq('status', 'accepted');

            let activePartnerId: string | null = null;
            let activePartnerEmail: string | null = null;

            if (sentShares && sentShares.length > 0) {
                activePartnerId = sentShares[0].shared_with_user_id;
                activePartnerEmail = sentShares[0].shared_with_email;
            } else {
                const { data: receivedShares } = await supabase
                    .from('profile_shares')
                    .select('*')
                    .eq('shared_with_user_id', user.id)
                    .eq('status', 'accepted');

                if (receivedShares && receivedShares.length > 0) {
                    activePartnerId = receivedShares[0].sharer_id;
                    const { data: partnerProfile } = await supabase
                        .from('profiles')
                        .select('email')
                        .eq('id', activePartnerId)
                        .single();
                    if (partnerProfile) {
                        activePartnerEmail = partnerProfile.email;
                    }
                }
            }

            setPartnerEmail(activePartnerEmail);

            // 2. Fetch accessible accounts (including shared ones)
            const { data: accs } = await supabase
                .from('accounts')
                .select('*')
                .order('created_at', { ascending: false });
            if (accs) {
                setAccounts(accs);
                const sum = accs.reduce((acc, curr) => acc + (curr.balance || 0), 0);
                setSharedBalance(sum);
            }

            // 3. Fetch joint transactions to calculate "Who paid what"
            const { data: transactions } = await supabase.from('transactions').select('*');
            if (transactions) {
                // Private/hidden count
                const hidden = transactions.filter(t => t.user_id === user.id && t.is_hidden).length;
                setHiddenCount(hidden);

                // Filter shared transactions (visible to both and type is expense)
                const jointExpenses = transactions.filter(t => t.type === 'expense' && !t.is_hidden);

                const mine = jointExpenses
                    .filter(t => t.user_id === user.id)
                    .reduce((acc, curr) => acc + (curr.amount || 0), 0);

                const partners = jointExpenses
                    .filter(t => t.user_id === activePartnerId)
                    .reduce((acc, curr) => acc + (curr.amount || 0), 0);

                setMyPaid(mine);
                setPartnerPaid(partners);
            }

            // 4. Fetch personal goals and partner's shared goals
            let goalsQuery = supabase
                .from('saving_goals')
                .select('*');

            if (activePartnerId) {
                goalsQuery = goalsQuery.or(`user_id.eq.${user.id},and(user_id.eq.${activePartnerId},is_shared.eq.true)`);
            } else {
                goalsQuery = goalsQuery.eq('user_id', user.id);
            }

            const { data: goals } = await goalsQuery;
            setSharedGoals(goals || []);

        } catch (err) {
            console.error('Error loading Together workspace:', err);
        }
    }, []);

    const handleOpenAccModal = (account?: any) => {
        if (account) {
            setEditingAccount(account);
            setAccName(account.name);
            setAccType(account.type);
            setAccBalance(account.balance.toString());
        } else {
            setEditingAccount(null);
            setAccName('');
            setAccType('bank');
            setAccBalance('');
        }
        setIsAccModalVisible(true);
    };

    const handleSaveAccount = async () => {
        if (!accName || !accBalance) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setIsAccLoading(true);
        try {
            if (editingAccount) {
                await callEdgeFunction('manage-accounts', 'PUT', {
                    id: editingAccount.id,
                    name: accName,
                    type: accType,
                    balance: parseFloat(accBalance),
                });
            } else {
                const { data: { user } } = await supabase.auth.getUser();
                await callEdgeFunction('manage-accounts', 'POST', {
                    name: accName,
                    type: accType,
                    balance: parseFloat(accBalance),
                    user_id: user?.id,
                });
            }
            setIsAccModalVisible(false);
            fetchTogetherData();
        } catch (error: any) {
            Alert.alert('Error', error.message);
        }
        setIsAccLoading(false);
    };

    const handleDeleteAccount = async () => {
        if (!editingAccount) return;

        Alert.alert(
            'Delete Account',
            'Are you sure you want to delete this account? This will also delete all associated transactions.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        setIsAccLoading(true);
                        try {
                            await callEdgeFunction('manage-accounts', 'DELETE', { id: editingAccount.id });
                            setIsAccModalVisible(false);
                            fetchTogetherData();
                        } catch (error: any) {
                            Alert.alert('Error', error.message);
                        }
                        setIsAccLoading(false);
                    },
                },
            ]
        );
    };

    const handleSharePress = (account: any) => {
        setSelectedAccountForShare(account);
        setShareEmail('');
        setIsShareModalVisible(true);
    };

    const handleShareAccount = async () => {
        if (!shareEmail.trim()) {
            Alert.alert('Error', 'Please enter an email address');
            return;
        }

        setIsSharing(true);
        try {
            const { data: { user: currentUser } } = await supabase.auth.getUser();
            if (currentUser) {
                const { error } = await supabase
                    .from('profile_shares')
                    .insert({
                        sharer_id: currentUser.id,
                        shared_with_email: shareEmail.trim().toLowerCase(),
                        status: 'pending'
                    });

                if (error) throw error;

                Alert.alert('Invitation Sent', `A workspace link invitation was sent to ${shareEmail}. They can confirm and accept it in their own Settings screen!`);
                setIsShareModalVisible(false);
                setShareEmail('');
                fetchTogetherData();
            }
        } catch (error: any) {
            Alert.alert('Error', error.message);
        } finally {
            setIsSharing(false);
        }
    };

    const handleOpenGoalModal = (goal?: any) => {
        if (goal) {
            setEditingGoal(goal);
            setNewGoalName(goal.name);
            setNewGoalTarget(goal.target_amount.toString());
            setNewGoalCurrent(goal.current_amount.toString());
            setNewGoalColor(goal.color || '#10b981');
            setNewGoalIsShared(goal.is_shared);
        } else {
            setEditingGoal(null);
            setNewGoalName('');
            setNewGoalTarget('');
            setNewGoalCurrent('0');
            setNewGoalColor('#10b981');
            setNewGoalIsShared(true);
        }
        setIsGoalModalVisible(true);
    };

    const handleDeleteGoal = async () => {
        if (!editingGoal) return;

        Alert.alert(
            'Delete Savings Pot',
            'Are you sure you want to delete this savings pot? This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        setIsSavingGoal(true);
                        try {
                            const { error } = await supabase
                                .from('saving_goals')
                                .delete()
                                .eq('id', editingGoal.id);

                            if (error) throw error;

                            Alert.alert('Deleted', `Savings pot "${editingGoal.name}" deleted successfully.`);
                            setIsGoalModalVisible(false);
                            fetchTogetherData();
                        } catch (err: any) {
                            Alert.alert('Error', err.message);
                        } finally {
                            setIsSavingGoal(false);
                        }
                    },
                },
            ]
        );
    };

    const handleSaveGoal = async () => {
        if (!newGoalName.trim() || !newGoalTarget.trim()) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setIsSavingGoal(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                if (editingGoal) {
                    const { error } = await supabase
                        .from('saving_goals')
                        .update({
                            name: newGoalName.trim(),
                            target_amount: parseFloat(newGoalTarget),
                            current_amount: parseFloat(newGoalCurrent || '0'),
                            color: newGoalColor,
                            is_shared: newGoalIsShared
                        })
                        .eq('id', editingGoal.id);

                    if (error) throw error;
                    Alert.alert('Success', `Savings pot "${newGoalName}" updated!`);
                } else {
                    const { error } = await supabase
                        .from('saving_goals')
                        .insert({
                            user_id: user.id,
                            name: newGoalName.trim(),
                            target_amount: parseFloat(newGoalTarget),
                            current_amount: parseFloat(newGoalCurrent || '0'),
                            color: newGoalColor,
                            is_shared: newGoalIsShared
                        });

                    if (error) throw error;
                    Alert.alert('Success', `Savings pot "${newGoalName}" created!`);
                }

                setIsGoalModalVisible(false);
                setNewGoalName('');
                setNewGoalTarget('');
                setNewGoalCurrent('0');
                setNewGoalColor('#10b981');
                setNewGoalIsShared(true);
                setEditingGoal(null);
                fetchTogetherData();
            }
        } catch (err: any) {
            Alert.alert('Error', err.message);
        } finally {
            setIsSavingGoal(false);
        }
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchTogetherData();
        setRefreshing(false);
    };

    useFocusEffect(
        useCallback(() => {
            fetchTogetherData();
        }, [fetchTogetherData])
    );

    const handleCancelInvitation = async () => {
        if (!sentPendingShare) return;

        Alert.alert(
            'Cancel Invitation',
            `Are you sure you want to cancel the link invitation sent to ${sentPendingShare.shared_with_email}?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Cancel Invite',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            const { error } = await supabase
                                .from('profile_shares')
                                .delete()
                                .eq('id', sentPendingShare.id);

                            if (error) throw error;
                            Alert.alert('Success', 'Invitation cancelled successfully.');
                            fetchTogetherData();
                        } catch (err: any) {
                            Alert.alert('Error', err.message);
                        }
                    }
                }
            ]
        );
    };

    const handleContributeGoal = (goal: any) => {
        setSelectedGoalForContribute(goal);
        setContributionAmount('');
        setIsContributeModalVisible(true);
    };

    const handleSaveContribution = async () => {
        if (!selectedGoalForContribute) return;
        const amount = parseFloat(contributionAmount);
        if (isNaN(amount) || amount <= 0) {
            Alert.alert('Error', 'Please enter a valid contribution amount.');
            return;
        }

        setIsContributing(true);
        try {
            const { error } = await supabase
                .from('saving_goals')
                .update({ current_amount: selectedGoalForContribute.current_amount + amount })
                .eq('id', selectedGoalForContribute.id);

            if (error) throw error;
            Alert.alert('Success', `Contributed $${amount} successfully!`);
            setIsContributeModalVisible(false);
            fetchTogetherData();
        } catch (err: any) {
            Alert.alert('Error', err.message);
        } finally {
            setIsContributing(false);
        }
    };

    return (
        <AppScreen scrollable={true} refreshing={refreshing} onRefresh={onRefresh} withSafeArea={true}>
            {/* Screen Title Header Row */}
            <View style={[styles.headerRow, { padding: spacing.md }]}>
                <View style={{ flex: 1 }}>
                    <View style={styles.titleRow}>
                        {partnerEmail ? (
                            <Heart color={colors.danger} fill={colors.danger} size={24} style={{ marginRight: spacing.sm }} />
                        ) : (
                            <Wallet color={colors.primary} size={24} style={{ marginRight: spacing.sm }} />
                        )}
                        <AppText variant="screenTitle" weight="bold">
                            {partnerEmail ? 'Together Cockpit' : 'Accounts Cockpit'}
                        </AppText>
                    </View>
                    {partnerEmail ? (
                        <AppBadge label={`Linked with: ${partnerEmail}`} variant="success" style={{ marginTop: spacing.xs }} />
                    ) : (
                        <AppBadge label="Individual Mode" variant="warning" style={{ marginTop: spacing.xs }} />
                    )}
                </View>
                <AiHeaderButton />
            </View>

            <View style={{ paddingHorizontal: spacing.md, paddingBottom: 100 }}>
                {/* AI Page Insight Card */}
                <PageAiInsight type="accounts" />

                {/* Premium Link Partner CTA banner card when single */}
                {!partnerEmail && !sentPendingShare && (
                    <AppCard variant="elevated" style={[styles.ctaBanner, { borderColor: colors.primary, borderWidth: 1 }]}>
                        <View style={styles.ctaHeader}>
                            <Heart color={colors.primary} fill={colors.primary} size={20} style={{ marginRight: spacing.sm }} />
                            <AppText variant="cardTitle" weight="bold" color="primary">
                                Link Partner Workspace 👥
                            </AppText>
                        </View>
                        <AppText variant="caption" color="textSecondary" style={{ marginTop: spacing.xs, marginBottom: spacing.md, lineHeight: 18 }}>
                            Unlock collaborative power! Connect your workspaces to track joint balances, split expenses, and share custom savings pots together.
                        </AppText>
                        <AppButton
                            title="Send Link Invitation"
                            onPress={() => setIsShareModalVisible(true)}
                        />
                    </AppCard>
                )}

                {/* Sent Pending share invitation status card */}
                {!partnerEmail && sentPendingShare && (
                    <AppCard variant="elevated" style={[styles.ctaBanner, { borderColor: colors.warning, borderWidth: 1 }]}>
                        <View style={styles.ctaHeader}>
                            <Heart color={colors.warning} fill={colors.warning} size={20} style={{ marginRight: spacing.sm }} />
                            <AppText variant="cardTitle" weight="bold" color="warning">
                                Invitation Pending ✉️
                            </AppText>
                        </View>
                        <AppText variant="caption" color="textSecondary" style={{ marginTop: spacing.xs, marginBottom: spacing.md, lineHeight: 18 }}>
                            You've invited <AppText weight="bold">{sentPendingShare.shared_with_email}</AppText> to link workspaces. We are waiting for them to accept it under their own Settings screen!
                        </AppText>
                        <AppButton
                            title="Cancel Link Invitation"
                            variant="outline"
                            onPress={handleCancelInvitation}
                        />
                    </AppCard>
                )}

                {/* Combined Joint Balance Hero - Only when Partner is Linked */}
                {partnerEmail && (
                    <AppCard variant="elevated" style={styles.sharedBalanceCard}>
                        <AppText variant="caption" weight="bold" color="textSecondary" style={{ textTransform: 'uppercase', letterSpacing: 0.5 }}>
                            Combined Joint Balance 👥
                        </AppText>
                        <AmountText value={sharedBalance} variant="display" weight="bold" showSign={false} style={{ marginVertical: spacing.xs }} />
                        <AppText variant="caption" color="textSecondary">
                            Combined safe balance representing your entire linked ecosystem.
                        </AppText>
                    </AppCard>
                )}

                {/* Connected Bank Accounts inline list - Always visible */}
                <View style={styles.section}>
                    <AppSectionHeader
                        title="Connected Accounts 🏦"
                        actionTitle="+ Add"
                        onActionPress={() => handleOpenAccModal()}
                    />
                    {accounts.length > 0 ? (
                        accounts.map((item) => (
                            <AppCard key={item.id} variant="default" style={styles.accountCard}>
                                <View style={styles.accountCardContent}>
                                    <TouchableOpacity
                                        style={{ flex: 1 }}
                                        onPress={() => handleOpenAccModal(item)}
                                        activeOpacity={0.7}
                                    >
                                        <AppText variant="cardTitle" weight="bold">
                                            {item.name}
                                        </AppText>
                                        <AppText variant="caption" color="textSecondary" style={{ marginTop: 2, textTransform: 'uppercase' }}>
                                            {item.type} Account
                                        </AppText>
                                        <AmountText value={item.balance} variant="sectionTitle" weight="bold" showSign={false} style={{ marginTop: spacing.sm }} />
                                    </TouchableOpacity>
                                    {partnerEmail && (
                                        <TouchableOpacity
                                            style={[styles.shareBtn, { backgroundColor: colors.primary }]}
                                            onPress={() => handleSharePress(item)}
                                            activeOpacity={0.7}
                                        >
                                            <Share2 size={12} color="#FFFFFF" style={{ marginRight: 4 }} />
                                            <AppText variant="label" weight="bold" color="white">
                                                Share
                                            </AppText>
                                        </TouchableOpacity>
                                    )}
                                </View>
                            </AppCard>
                        ))
                    ) : (
                        <EmptyState
                            title="No Connected Accounts"
                            description="Add your cash, credit, or bank cards here to begin tracking joint budgets."
                            buttonTitle="Add Account"
                            onButtonPress={() => handleOpenAccModal()}
                        />
                    )}
                </View>

                {/* Shared split progress bar: "Who Paid What" Split ledger - Only when Partner is Linked */}
                {partnerEmail && (
                    <View style={styles.section}>
                        <AppCard variant="elevated" style={styles.splitCard}>
                            <AppText variant="cardTitle" weight="bold" style={{ marginBottom: spacing.md }}>
                                Shared Expenses Split
                            </AppText>

                            <View style={styles.splitRow}>
                                <View style={styles.splitItem}>
                                    <AppText variant="caption" color="textSecondary">
                                        You Paid
                                    </AppText>
                                    <AmountText value={myPaid} type="positive" variant="cardTitle" weight="bold" />
                                </View>
                                <View style={[styles.splitDivider, { backgroundColor: colors.border }]} />
                                <View style={styles.splitItem}>
                                    <AppText variant="caption" color="textSecondary">
                                        Partner Paid
                                    </AppText>
                                    <AmountText value={partnerPaid} style={{ color: colors.accent }} variant="cardTitle" weight="bold" />
                                </View>
                            </View>

                            {/* Double colored bar split representation */}
                            {(myPaid > 0 || partnerPaid > 0) ? (
                                <View style={[styles.splitProgressBar, { backgroundColor: colors.border, borderRadius: radius.full }]}>
                                    {myPaid > 0 && <View style={{ flex: myPaid, backgroundColor: colors.primary }} />}
                                    {partnerPaid > 0 && <View style={{ flex: partnerPaid, backgroundColor: colors.accent }} />}
                                </View>
                            ) : (
                                <AppText variant="caption" color="textSecondary" align="center" style={{ marginTop: spacing.sm }}>
                                    No shared expense records found for this month yet.
                                </AppText>
                            )}
                        </AppCard>
                    </View>
                )}

                {/* Savings Goals / Pots - Always visible */}
                <View style={styles.section}>
                    <AppSectionHeader
                        title={partnerEmail ? "Shared Savings Goals 🏺" : "Savings Goals 🏺"}
                        actionTitle="+ Pot"
                        onActionPress={() => handleOpenGoalModal()}
                    />
                    {sharedGoals.length > 0 ? (
                        sharedGoals.map((goal) => {
                            const ratio = goal.target_amount > 0 ? (goal.current_amount / goal.target_amount) : 0;
                            const percent = Math.min(100, Math.round(ratio * 100));
                            const isOwner = goal.user_id === currentUserId;
                            return (
                                <AppCard key={goal.id} variant="default" style={styles.goalCard}>
                                    <View style={styles.goalHeader}>
                                        <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}>
                                            <AppText variant="cardTitle" weight="bold">
                                                {goal.name}
                                            </AppText>
                                            {isOwner && (
                                                <TouchableOpacity onPress={() => handleOpenGoalModal(goal)} style={{ padding: 4 }}>
                                                    <Edit2 size={14} color={colors.textSecondary} />
                                                </TouchableOpacity>
                                            )}
                                            {goal.is_shared && partnerEmail && (
                                                <AppBadge label="Shared" variant="success" style={{ marginLeft: 4 }} />
                                            )}
                                        </View>
                                        <View style={styles.amountsRow}>
                                            <AmountText value={goal.current_amount} showSign={false} weight="bold" />
                                            <AppText variant="caption" color="textSecondary">
                                                {' '}of{' '}
                                            </AppText>
                                            <AmountText value={goal.target_amount} showSign={false} style={{ color: colors.textSecondary }} weight="medium" />
                                        </View>
                                    </View>

                                    <AppProgressBar progress={ratio} color={goal.color} style={{ marginVertical: spacing.sm }} />

                                    <View style={styles.goalFooter}>
                                        <AppText variant="caption" color="textSecondary">
                                            Progress: {percent}%
                                        </AppText>
                                        <TouchableOpacity
                                            onPress={() => handleContributeGoal(goal)}
                                            style={[styles.contributeBtn, { borderColor: goal.color || colors.primary }]}
                                            activeOpacity={0.7}
                                        >
                                            <AppText variant="caption" weight="bold" style={{ color: goal.color || colors.primary }}>
                                                Add Money
                                            </AppText>
                                        </TouchableOpacity>
                                    </View>
                                </AppCard>
                            );
                        })
                    ) : (
                        <EmptyState
                            title="No Savings Pots Set"
                            description={partnerEmail ? "Formulate unified dreams. Create custom shared savings goals with your partner." : "Create custom savings goals to track your pots and budget achievements."}
                            buttonTitle="Add Savings Pot"
                            onButtonPress={() => handleOpenGoalModal()}
                        />
                    )}
                </View>

                {/* Trustworthy Privacy Shield card - Always visible */}
                <View style={styles.section}>
                    <AppCard variant="muted" style={styles.privacyCard}>
                        <View style={styles.privacyHeader}>
                            <ShieldCheck size={20} color={colors.primary} style={{ marginRight: spacing.sm }} />
                            <AppText variant="cardTitle" weight="bold" color="primary">
                                Collaborative Privacy Shield
                            </AppText>
                        </View>
                        <AppText variant="caption" color="textSecondary" style={{ lineHeight: 18, marginTop: spacing.xs }}>
                            Hidden transactions stay private and are never shared or shown to your partner. You have {hiddenCount} transactions safely hidden currently.
                        </AppText>
                    </AppCard>
                </View>
            </View>

            {/* Workspace Link Invite Modal */}
            <Modal visible={isShareModalVisible} animationType="fade" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={[styles.shareModalContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <AppText variant="sectionTitle" weight="bold">
                            Link Partner Workspace
                        </AppText>
                        <AppText variant="caption" color="textSecondary" style={{ marginVertical: spacing.sm, lineHeight: 18 }}>
                            Invite your partner to view and manage this account and link your entire workspaces together! They will see shared accounts, joint transactions, and Spending Analytics.
                        </AppText>

                        <Input
                            placeholder="partner@example.com"
                            value={shareEmail}
                            onChangeText={setShareEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />

                        <View style={styles.modalButtons}>
                            <AppButton
                                title="Cancel"
                                variant="outline"
                                onPress={() => setIsShareModalVisible(false)}
                                style={{ flex: 1, marginRight: spacing.sm }}
                            />
                            <AppButton
                                title="Send Invite"
                                onPress={handleShareAccount}
                                isLoading={isSharing}
                                style={{ flex: 1 }}
                            />
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Bank Account CRUD Modal */}
            <Modal visible={isAccModalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.modalHeader}>
                            <AppText variant="sectionTitle" weight="bold">
                                {editingAccount ? 'Edit Account' : 'New Account'}
                            </AppText>
                            {editingAccount && (
                                <TouchableOpacity onPress={handleDeleteAccount} style={styles.deleteButton}>
                                    <Trash2 color={colors.danger} size={20} />
                                </TouchableOpacity>
                            )}
                        </View>

                        <Input label="Account Name" placeholder="e.g. Monzo Joint" value={accName} onChangeText={setAccName} />
                        <Input label="Balance ($)" placeholder="0.00" keyboardType="numeric" value={accBalance} onChangeText={setAccBalance} />

                        <AppText variant="caption" weight="bold" color="textSecondary" style={{ marginTop: spacing.md, marginBottom: spacing.xs }}>
                            Account Type
                        </AppText>
                        <View style={styles.typeSelectorRow}>
                            {['bank', 'cash', 'credit'].map((t) => {
                                const isSelected = accType === t;
                                return (
                                    <TouchableOpacity
                                        key={t}
                                        style={[
                                            styles.typeButton,
                                            {
                                                borderColor: isSelected ? colors.primary : colors.border,
                                                backgroundColor: isSelected ? colors.surfaceMuted : colors.surface,
                                            },
                                        ]}
                                        onPress={() => setAccType(t)}
                                    >
                                        <AppText variant="caption" weight={isSelected ? 'bold' : 'regular'} color={isSelected ? 'primary' : 'textPrimary'}>
                                            {t.toUpperCase()}
                                        </AppText>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        <View style={styles.modalButtons}>
                            <AppButton
                                title="Cancel"
                                variant="outline"
                                onPress={() => setIsAccModalVisible(false)}
                                style={{ flex: 1, marginRight: spacing.sm }}
                            />
                            <AppButton
                                title={editingAccount ? 'Update' : 'Create'}
                                onPress={handleSaveAccount}
                                isLoading={isAccLoading}
                                style={{ flex: 1 }}
                            />
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Savings Pot Creation / Editing Modal */}
            <Modal visible={isGoalModalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.modalHeader}>
                            <AppText variant="sectionTitle" weight="bold">
                                {editingGoal ? 'Edit Savings Pot 🏺' : 'New Savings Pot 🏺'}
                            </AppText>
                            {editingGoal && (
                                <TouchableOpacity onPress={handleDeleteGoal} style={styles.deleteButton}>
                                    <Trash2 color={colors.danger} size={20} />
                                </TouchableOpacity>
                            )}
                        </View>
                        <AppText variant="caption" color="textSecondary" style={{ marginBottom: spacing.md }}>
                            {editingGoal ? 'Edit targets, colors, and balance of your savings pot.' : 'Unified targets are easier to achieve together.'}
                        </AppText>

                        <Input label="Pot Name" placeholder="e.g. Holiday in Lisbon" value={newGoalName} onChangeText={setNewGoalName} />
                        <Input label="Target Amount ($)" placeholder="e.g. 2000.00" keyboardType="numeric" value={newGoalTarget} onChangeText={setNewGoalTarget} />
                        <Input label="Current Saved Balance ($)" placeholder="0.00" keyboardType="numeric" value={newGoalCurrent} onChangeText={setNewGoalCurrent} />

                        {partnerEmail && (
                            <View style={styles.shareToggleRow}>
                                <AppText variant="caption" weight="bold" color="textSecondary">
                                    Share Pot with Partner
                                </AppText>
                                <TouchableOpacity
                                    style={[
                                        styles.shareToggleButton,
                                        {
                                            backgroundColor: newGoalIsShared ? colors.primary : colors.surfaceMuted,
                                            borderColor: newGoalIsShared ? colors.primary : colors.border
                                        }
                                    ]}
                                    onPress={() => setNewGoalIsShared(!newGoalIsShared)}
                                >
                                    <AppText variant="caption" weight="bold" color={newGoalIsShared ? 'white' : 'textSecondary'}>
                                        {newGoalIsShared ? 'SHARED' : 'PRIVATE'}
                                    </AppText>
                                </TouchableOpacity>
                            </View>
                        )}

                        <AppText variant="caption" weight="bold" color="textSecondary" style={{ marginTop: spacing.md, marginBottom: spacing.xs }}>
                            Pot Theme Color
                        </AppText>
                        <View style={styles.colorSelectRow}>
                            {['#10b981', '#f97316', '#8b5cf6', '#ec4899', '#eab308'].map((c) => {
                                const isSelected = newGoalColor === c;
                                return (
                                    <TouchableOpacity
                                        key={c}
                                        style={[
                                            styles.colorOption,
                                            {
                                                backgroundColor: c,
                                                borderColor: isSelected ? colors.textPrimary : 'transparent',
                                                borderWidth: isSelected ? 3 : 0,
                                            },
                                        ]}
                                        onPress={() => setNewGoalColor(c)}
                                    />
                                );
                            })}
                        </View>

                        <View style={styles.modalButtons}>
                            <AppButton
                                title="Cancel"
                                variant="outline"
                                onPress={() => {
                                    setIsGoalModalVisible(false);
                                    setNewGoalName('');
                                    setNewGoalTarget('');
                                    setNewGoalCurrent('0');
                                    setNewGoalColor('#10b981');
                                    setNewGoalIsShared(true);
                                    setEditingGoal(null);
                                }}
                                style={{ flex: 1, marginRight: spacing.sm }}
                            />
                            <AppButton
                                title={editingGoal ? 'Update Pot' : 'Create Pot'}
                                onPress={handleSaveGoal}
                                isLoading={isSavingGoal}
                                style={{ flex: 1 }}
                            />
                        </View>
                    </View>
                </View>
            </Modal>

            {/* Savings Pot Contribution Modal */}
            <Modal visible={isContributeModalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <AppText variant="sectionTitle" weight="bold" style={{ marginBottom: spacing.xs }}>
                            Contribute to Pot 💰
                        </AppText>
                        <AppText variant="caption" color="textSecondary" style={{ marginBottom: spacing.md }}>
                            Add funds to "{selectedGoalForContribute?.name}"
                        </AppText>

                        <Input
                            label="Contribution Amount ($)"
                            placeholder="e.g. 50.00"
                            keyboardType="numeric"
                            value={contributionAmount}
                            onChangeText={setContributionAmount}
                        />

                        <View style={styles.modalButtons}>
                            <AppButton
                                title="Cancel"
                                variant="outline"
                                onPress={() => {
                                    setIsContributeModalVisible(false);
                                    setSelectedGoalForContribute(null);
                                    setContributionAmount('');
                                }}
                                style={{ flex: 1, marginRight: spacing.sm }}
                            />
                            <AppButton
                                title="Contribute"
                                onPress={handleSaveContribution}
                                isLoading={isContributing}
                                style={{ flex: 1 }}
                            />
                        </View>
                    </View>
                </View>
            </Modal>
        </AppScreen>
    );
};

const styles = StyleSheet.create({
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 5,
    },
    header: {
        marginBottom: 10,
    },
    titleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    sharedBalanceCard: {
        marginVertical: 10,
    },
    section: {
        marginTop: 20,
    },
    accountCard: {
        marginVertical: 6,
    },
    accountCardContent: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    shareBtn: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 16,
    },
    splitCard: {
        marginVertical: 0,
    },
    splitRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    splitItem: {
        flex: 1,
        alignItems: 'center',
    },
    splitDivider: {
        width: 1,
        height: 28,
    },
    splitProgressBar: {
        height: 16,
        flexDirection: 'row',
        overflow: 'hidden',
        marginTop: 6,
    },
    goalCard: {
        marginBottom: 12,
    },
    goalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    amountsRow: {
        flexDirection: 'row',
        alignItems: 'baseline',
    },
    goalFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 4,
    },
    contributeBtn: {
        borderWidth: 1,
        borderRadius: 16,
        paddingVertical: 4,
        paddingHorizontal: 12,
    },
    privacyCard: {
        marginVertical: 0,
    },
    privacyHeader: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'flex-end',
    },
    modalContent: {
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        borderWidth: 1,
        padding: 24,
        paddingBottom: 40,
    },
    shareModalContent: {
        borderRadius: 24,
        borderWidth: 1,
        padding: 24,
        margin: 20,
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    deleteButton: {
        padding: 4,
    },
    typeSelectorRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 16,
    },
    typeButton: {
        flex: 1,
        borderWidth: 1,
        borderRadius: 16,
        paddingVertical: 10,
        alignItems: 'center',
    },
    colorSelectRow: {
        flexDirection: 'row',
        gap: 12,
        marginVertical: 16,
    },
    colorOption: {
        width: 36,
        height: 36,
        borderRadius: 18,
    },
    modalButtons: {
        flexDirection: 'row',
        marginTop: 20,
    },
    ctaBanner: {
        padding: 20,
        borderRadius: 16,
        marginBottom: 16,
    },
    ctaHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    shareToggleRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 16,
        marginBottom: 8,
    },
    shareToggleButton: {
        borderWidth: 1,
        borderRadius: 16,
        paddingVertical: 6,
        paddingHorizontal: 16,
    },
});
