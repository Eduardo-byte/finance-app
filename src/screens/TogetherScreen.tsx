import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../services/supabase';
import { Heart, Wallet, ShieldCheck, Award, Plus, Share2 } from 'lucide-react-native';
import { useThemeStore } from '../store/useThemeStore';
import { StatCard } from '../components/dashboard/StatCard';
import { Button } from '../components/ui/Button';

export const TogetherScreen = () => {
    const [refreshing, setRefreshing] = useState(false);
    const [partnerEmail, setPartnerEmail] = useState<string | null>(null);
    const [sharedBalance, setSharedBalance] = useState(0);
    const [myPaid, setMyPaid] = useState(0);
    const [partnerPaid, setPartnerPaid] = useState(0);
    const [hiddenCount, setHiddenCount] = useState(0);
    const [sharedGoals, setSharedGoals] = useState<any[]>([]);

    // Dynamic Goal Creator States
    const [isGoalModalVisible, setIsGoalModalVisible] = useState(false);
    const [newGoalName, setNewGoalName] = useState('');
    const [newGoalTarget, setNewGoalTarget] = useState('');
    const [newGoalColor, setNewGoalColor] = useState('#10b981');
    const [isSavingGoal, setIsSavingGoal] = useState(false);

    const { isDarkMode } = useThemeStore();
    try {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;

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

        // 2. Fetch shared accounts balance
        const { data: accounts } = await supabase.from('accounts').select('*');
        if (accounts) {
            // Shared accounts are accounts where we are partners with the owner
            const sharedAccs = accounts.filter(acc => acc.user_id !== user.id || activePartnerId);
            const sum = sharedAccs.reduce((acc, curr) => acc + (curr.balance || 0), 0);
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

        // 4. Fetch shared saving goals
        const { data: goals } = await supabase
            .from('saving_goals')
            .select('*')
            .eq('is_shared', true);
        setSharedGoals(goals || []);

    } catch (err) {
        console.error('Error loading Together workspace:', err);
    }
}, []);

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

const handleContributeGoal = async (goal: any) => {
    Alert.prompt(
        'Contribute to Pot 💰',
        `Enter amount to add to "${goal.name}":`,
        [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Contribute',
                onPress: async (amountText?: string) => {
                    const amount = parseFloat(amountText || '0');
                    if (isNaN(amount) || amount <= 0) {
                        Alert.alert('Error', 'Please enter a valid contribution amount.');
                        return;
                    }

                    try {
                        const { error } = await supabase
                            .from('saving_goals')
                            .update({ current_amount: goal.current_amount + amount })
                            .eq('id', goal.id);

                        if (error) throw error;
                        Alert.alert('Success', `Contributed $${amount} successfully!`);
                        fetchTogetherData();
                    } catch (err: any) {
                        Alert.alert('Error', err.message);
                    }
                }
            }
        ],
        'plain-text',
        '',
        'number-pad'
    );
};

return (
    <ScrollView
        style={[styles.container, { backgroundColor: themeBg }]}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
        <View style={styles.header}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Heart color="#ef4444" fill="#ef4444" size={24} />
                <Text style={[styles.title, { color: themeTextColor }]}>Together Workspace</Text>
            </View>
            {partnerEmail ? (
                <Text style={[styles.subtitle, { color: themeMutedText }]}>Linked with: {partnerEmail}</Text>
            ) : (
                <Text style={[styles.subtitle, { color: '#ef4444' }]}>⚠️ No active partner linked. Invite on Settings!</Text>
            )}
        </View>

        {partnerEmail ? (
            <View style={styles.content}>
                {/* Combined Balance Section */}
                <View style={styles.statsContainer}>
                    <View style={[styles.sharedBalanceCard, { backgroundColor: isDarkMode ? '#111827' : '#eff6ff', borderColor: isDarkMode ? '#1e293b' : '#bfdbfe' }]}>
                        <Text style={[styles.sharedBalanceLabel, { color: isDarkMode ? '#94a3b8' : '#475569' }]}>Joint/Shared Balance 👥</Text>
                        <Text style={[styles.sharedBalanceValue, { color: '#10b981' }]}>
                            ${sharedBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </Text>
                        <Text style={[styles.sharedBalanceMuted, { color: themeMutedText }]}>
                            Combined balances of all shared and joint accounts.
                        </Text>
                    </View>
                </View>

                {/* Who Paid What Split Ledger */}
                <View style={styles.statsContainer}>
                    <View style={[styles.splitCard, { backgroundColor: themeCardBg, borderColor: themeBorder }]}>
                        <Text style={[styles.sectionTitle, { color: themeTextColor, marginBottom: 12 }]}>Shared Expenses Split</Text>

                        <View style={styles.splitRow}>
                            <View style={styles.splitItem}>
                                <Text style={[styles.splitLabel, { color: themeMutedText }]}>You Paid</Text>
                                <Text style={[styles.splitValue, { color: '#10b981' }]}>${myPaid.toFixed(2)}</Text>
                            </View>
                            <View style={[styles.splitDivider, { backgroundColor: themeBorder }]} />
                            <View style={styles.splitItem}>
                                <Text style={[styles.splitLabel, { color: themeMutedText }]}>Partner Paid</Text>
                                <Text style={[styles.splitValue, { color: '#f97316' }]}>${partnerPaid.toFixed(2)}</Text>
                            </View>
                        </View>

                        {/* Comparison Bar */}
                        {(myPaid > 0 || partnerPaid > 0) && (
                            <View style={{ height: 16, borderRadius: 8, flexDirection: 'row', overflow: 'hidden', marginTop: 12 }}>
                                {myPaid > 0 && <View style={{ flex: myPaid, backgroundColor: '#10b981' }} />}
                                {partnerPaid > 0 && <View style={{ flex: partnerPaid, backgroundColor: '#f97316' }} />}
                            </View>
                        )}
                    </View>
                </View>

                {/* Shared Saving Goals / Pots */}
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: themeTextColor, marginBottom: 12 }]}>Shared Savings Goals 🏺</Text>
                    {sharedGoals.length > 0 ? (
                        sharedGoals.map((goal) => {
                            const ratio = goal.target_amount > 0 ? (goal.current_amount / goal.target_amount) : 0;
                            const percent = Math.min(100, Math.round(ratio * 100));
                            return (
                                <View key={goal.id} style={[styles.goalCard, { backgroundColor: themeCardBg, borderColor: themeBorder }]}>
                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                        <Text style={[styles.goalName, { color: themeTextColor }]}>{goal.name}</Text>
                                        <Text style={[styles.goalValue, { color: goal.color || '#10b981' }]}>
                                            ${goal.current_amount} / ${goal.target_amount}
                                        </Text>
                                    </View>

                                    <View style={[styles.progressBarBg, { backgroundColor: isDarkMode ? '#1e293b' : '#e2e8f0', marginBottom: 12 }]}>
                                        <View style={[styles.progressBarFill, { width: `${percent}%`, backgroundColor: goal.color || '#10b981' }]} />
                                    </View>

                                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Text style={{ fontSize: 12, color: themeMutedText }}>Progress: {percent}%</Text>
                                        <TouchableOpacity onPress={() => handleContributeGoal(goal)} style={[styles.contributeBtn, { borderColor: goal.color || '#10b981' }]}>
                                            <Text style={[styles.contributeBtnText, { color: goal.color || '#10b981' }]}>Add Money</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            );
                        })
                    ) : (
                        <Text style={[styles.emptyText, { color: themeMutedText }]}>No shared goals found. Add one in Accounts/Budgets!</Text>
                    )}
                </View>

                {/* Privacy Safe Shield Badge */}
                <View style={styles.statsContainer}>
                    <View style={[styles.privacyBadge, { backgroundColor: isDarkMode ? '#1e293b' : '#f0fdf4', borderColor: isDarkMode ? '#10b981' : '#bbf7d0' }]}>
                        <ShieldCheck size={20} color="#10b981" />
                        <Text style={[styles.privacyBadgeText, { color: isDarkMode ? '#ffffff' : '#166534' }]}>
                            🔒 Privacy Enabled: {hiddenCount} of your transactions are hidden from your partner.
                        </Text>
                    </View>
                </View>
            </View>
        ) : (
            <View style={styles.emptyContainer}>
                <Text style={[styles.emptyHeader, { color: themeTextColor }]}>No Partner Connected</Text>
                <Text style={[styles.emptySubtitle, { color: themeMutedText }]}>
                    Linking your accounts with a partner allows both of you to manage household budgets, track joint accounts, see joint contributions, and save together!
                </Text>
                <Text style={[styles.emptySubtitle, { color: themeMutedText, marginTop: 12 }]}>
                    Go to the **Settings tab** to send an invite and link your workspaces.
                </Text>
            </View>
        )}
        <View style={{ height: 40 }} />
    </ScrollView>
);
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    header: {
        padding: 24,
        paddingBottom: 12,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
    },
    subtitle: {
        fontSize: 14,
        marginTop: 4,
    },
    content: {
        paddingBottom: 24,
    },
    statsContainer: {
        paddingHorizontal: 24,
        marginTop: 12,
    },
    sharedBalanceCard: {
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
    },
    sharedBalanceLabel: {
        fontSize: 13,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        marginBottom: 6,
    },
    sharedBalanceValue: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    sharedBalanceMuted: {
        fontSize: 12,
        lineHeight: 18,
    },
    splitCard: {
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
    },
    splitRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginVertical: 12,
    },
    splitItem: {
        flex: 1,
        alignItems: 'center',
    },
    splitLabel: {
        fontSize: 13,
        marginBottom: 4,
    },
    splitValue: {
        fontSize: 22,
        fontWeight: 'bold',
    },
    splitDivider: {
        width: 1,
        height: '100%',
    },
    splitSummaryBox: {
        padding: 12,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 12,
    },
    splitOwedText: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    section: {
        paddingHorizontal: 24,
        marginTop: 20,
    },
    goalCard: {
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 12,
    },
    goalName: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    goalValue: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    progressBarBg: {
        height: 8,
        borderRadius: 4,
        width: '100%',
        overflow: 'hidden',
    },
    progressBarFill: {
        height: '100%',
        borderRadius: 4,
    },
    contributeBtn: {
        paddingVertical: 4,
        paddingHorizontal: 12,
        borderRadius: 12,
        borderWidth: 1,
    },
    contributeBtnText: {
        fontSize: 12,
        fontWeight: 'bold',
    },
    emptyText: {
        fontSize: 14,
        fontStyle: 'italic',
        textAlign: 'center',
        marginVertical: 12,
    },
    privacyBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        gap: 8,
        marginTop: 12,
    },
    privacyBadgeText: {
        fontSize: 12,
        flex: 1,
        lineHeight: 18,
    },
    emptyContainer: {
        padding: 32,
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 40,
    },
    emptyHeader: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 12,
    },
    emptySubtitle: {
        fontSize: 14,
        textAlign: 'center',
        lineHeight: 22,
    },
});
