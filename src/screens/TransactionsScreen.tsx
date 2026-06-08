import React, { useState, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, RefreshControl, ScrollView, TextInput } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Plus, ChevronLeft, ChevronRight, Search, EyeOff, Users, ArrowUpRight, ArrowDownLeft } from 'lucide-react-native';
import { callEdgeFunction } from '../services/api';
import { TransactionForm } from '../components/transactions/TransactionForm';
import { useAppTheme } from '../theme';

// UI Components
import { AppScreen } from '../components/ui/AppScreen';
import { AppCard } from '../components/ui/AppCard';
import { AppText } from '../components/ui/AppText';
import { AppButton } from '../components/ui/AppButton';
import { AppBadge } from '../components/ui/AppBadge';
import { AmountText } from '../components/ui/AmountText';
import { ListRow } from '../components/ui/ListRow';
import { EmptyState } from '../components/ui/EmptyState';
import { PageAiInsight } from '../components/ui/PageAiInsight';
import { AiHeaderButton } from '../components/ui/AiHeaderButton';

export const TransactionsScreen = () => {
    const { colors, spacing, radius } = useAppTheme();
    const [transactions, setTransactions] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<any | null>(null);
    const [selectedDate, setSelectedDate] = useState(new Date());

    // Search and Filter states
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState<'All' | 'Income' | 'Expenses' | 'Shared' | 'Hidden'>('All');

    const fetchTransactions = useCallback(async () => {
        try {
            const month = (selectedDate.getMonth() + 1).toString();
            const year = selectedDate.getFullYear().toString();
            const data = await callEdgeFunction('manage-transactions', 'GET', undefined, { month, year });
            setTransactions(data || []);
        } catch (error) {
            console.error('Error fetching transactions:', error);
        }
    }, [selectedDate]);

    useFocusEffect(
        useCallback(() => {
            fetchTransactions();
        }, [fetchTransactions])
    );

    const handlePrevMonth = () => {
        setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() - 1, 1));
    };

    const handleNextMonth = () => {
        setSelectedDate(new Date(selectedDate.getFullYear(), selectedDate.getMonth() + 1, 1));
    };

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchTransactions();
        setRefreshing(false);
    };

    const handleOpenForm = (transaction?: any) => {
        setEditingTransaction(transaction || null);
        setIsFormVisible(true);
    };

    const handleCloseForm = () => {
        setIsFormVisible(false);
        setEditingTransaction(null);
    };

    // Filter and search logic on transactions
    const getFilteredTransactions = () => {
        return transactions.filter((tx) => {
            // Text Search filter
            const noteMatch = tx.note?.toLowerCase().includes(searchQuery.toLowerCase());
            const catMatch = tx.categories?.name?.toLowerCase().includes(searchQuery.toLowerCase());
            const textMatch = noteMatch || catMatch || searchQuery === '';

            if (!textMatch) return false;

            // Chip filter
            if (activeFilter === 'All') return true;
            if (activeFilter === 'Income') return tx.type === 'income';
            if (activeFilter === 'Expenses') return tx.type === 'expense';
            if (activeFilter === 'Hidden') return tx.is_hidden === true;
            if (activeFilter === 'Shared') return tx.is_hidden !== true; // In this collaborative setup, non-hidden are shared!

            return true;
        });
    };

    const filteredTransactions = getFilteredTransactions();

    const monthlyIncome = filteredTransactions
        .filter((t) => t.type === 'income')
        .reduce((acc, t) => acc + (t.amount || 0), 0);
    const monthlyExpenses = filteredTransactions
        .filter((t) => t.type === 'expense')
        .reduce((acc, t) => acc + (t.amount || 0), 0);
    const netBalance = monthlyIncome - monthlyExpenses;

    // Helper: Group Transactions by Date
    const getGroupedTransactions = () => {
        const groups: { [date: string]: any[] } = {};

        filteredTransactions.forEach((tx) => {
            const dateObj = new Date(tx.date);
            const todayStr = new Date().toDateString();
            const yesterdayObj = new Date();
            yesterdayObj.setDate(yesterdayObj.getDate() - 1);
            const yesterdayStr = yesterdayObj.toDateString();
            const txDateStr = dateObj.toDateString();

            let dateLabel = dateObj.toLocaleDateString(undefined, {
                weekday: 'long',
                month: 'long',
                day: 'numeric',
            });

            if (txDateStr === todayStr) {
                dateLabel = 'Today';
            } else if (txDateStr === yesterdayStr) {
                dateLabel = 'Yesterday';
            }

            if (!groups[dateLabel]) {
                groups[dateLabel] = [];
            }
            groups[dateLabel].push(tx);
        });

        return Object.keys(groups).map((date) => ({
            date,
            data: groups[date],
        }));
    };

    const groupedTransactions = getGroupedTransactions();

    return (
        <AppScreen withSafeArea={true} scrollable={false}>
            {/* Month Picker Row */}
            <View style={[styles.monthSelector, { backgroundColor: colors.surface, borderBottomColor: colors.border, paddingRight: spacing.md }]}>
                <View style={{ flex: 1, flexDirection: 'row', justifyContent: 'center', alignItems: 'center' }}>
                    <TouchableOpacity onPress={handlePrevMonth} style={styles.chevron}>
                        <ChevronLeft color={colors.textPrimary} size={22} />
                    </TouchableOpacity>
                    <AppText variant="cardTitle" weight="bold" style={{ marginHorizontal: spacing.md }}>
                        {selectedDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                    </AppText>
                    <TouchableOpacity onPress={handleNextMonth} style={styles.chevron}>
                        <ChevronRight color={colors.textPrimary} size={22} />
                    </TouchableOpacity>
                </View>
                <AiHeaderButton />
            </View>

            {/* Quick summary stats */}
            <View style={[styles.summaryContainer, { backgroundColor: colors.surface, borderBottomColor: colors.border, padding: spacing.md }]}>
                <View style={styles.summaryItem}>
                    <AppText variant="label" weight="bold" color="textSecondary" style={{ textTransform: 'uppercase' }}>
                        Income
                    </AppText>
                    <AmountText value={monthlyIncome} type="income" variant="cardTitle" weight="bold" />
                </View>
                <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
                <View style={styles.summaryItem}>
                    <AppText variant="label" weight="bold" color="textSecondary" style={{ textTransform: 'uppercase' }}>
                        Expenses
                    </AppText>
                    <AmountText value={monthlyExpenses} type="expense" variant="cardTitle" weight="bold" />
                </View>
                <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
                <View style={styles.summaryItem}>
                    <AppText variant="label" weight="bold" color="textSecondary" style={{ textTransform: 'uppercase' }}>
                        Net Balance
                    </AppText>
                    <AmountText value={netBalance} type={netBalance >= 0 ? 'positive' : 'negative'} variant="cardTitle" weight="bold" />
                </View>
            </View>

            {/* Filter and Search Section */}
            <View style={[styles.filterSection, { padding: spacing.md }]}>
                <View style={[styles.searchBar, { backgroundColor: colors.surfaceMuted, borderRadius: radius.md }]}>
                    <Search size={18} color={colors.textSecondary} style={{ marginRight: spacing.sm }} />
                    <TextInput
                        placeholder="Search notes or categories..."
                        placeholderTextColor={colors.textSecondary}
                        value={searchQuery}
                        onChangeText={setSearchQuery}
                        style={[styles.searchInput, { color: colors.textPrimary }]}
                    />
                </View>

                {/* Horizontal Scroll of Filter Chips */}
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipsScroll}>
                    {(['All', 'Income', 'Expenses', 'Shared', 'Hidden'] as const).map((filter) => {
                        const isSelected = activeFilter === filter;
                        return (
                            <TouchableOpacity
                                key={filter}
                                style={[
                                    styles.chip,
                                    {
                                        backgroundColor: isSelected ? colors.primary : colors.surface,
                                        borderColor: isSelected ? 'transparent' : colors.border,
                                    },
                                ]}
                                onPress={() => setActiveFilter(filter)}
                            >
                                <AppText
                                    variant="caption"
                                    weight="semibold"
                                    style={{ color: isSelected ? '#FFFFFF' : colors.textSecondary }}
                                >
                                    {filter}
                                </AppText>
                            </TouchableOpacity>
                        );
                    })}
                </ScrollView>
            </View>

            {/* Date-grouped Transactions list */}
            <ScrollView
                style={styles.flex}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
                contentContainerStyle={{ paddingBottom: 100, paddingHorizontal: spacing.md }}
            >
                <PageAiInsight type="transactions" />

                {groupedTransactions.length > 0 ? (
                    groupedTransactions.map((group) => (
                        <View key={group.date} style={styles.groupContainer}>
                            <View style={styles.groupHeader}>
                                <AppText variant="label" weight="bold" color="textSecondary" style={{ textTransform: 'uppercase' }}>
                                    {group.date}
                                </AppText>
                            </View>
                            <AppCard variant="default" style={styles.groupCard}>
                                {group.data.map((item, index) => (
                                    <ListRow
                                        key={item.id}
                                        title={item.note || item.categories?.name || 'Transaction'}
                                        subtitle={
                                            <View style={styles.rowSubtitle}>
                                                <AppText variant="caption" color="textSecondary">
                                                    {item.accounts?.name || 'Account'}
                                                </AppText>
                                                <AppText variant="caption" color="textSecondary">
                                                    {' • '}{item.expense_nature || 'N/A'}
                                                </AppText>
                                                {item.is_hidden ? (
                                                    <View style={styles.badgeRow}>
                                                        <EyeOff size={12} color={colors.textSecondary} style={{ marginLeft: 6 }} />
                                                        <AppText variant="label" color="textSecondary" style={{ marginLeft: 2 }}>
                                                            Private
                                                        </AppText>
                                                    </View>
                                                ) : (
                                                    <View style={styles.badgeRow}>
                                                        <Users size={12} color={colors.primary} style={{ marginLeft: 6 }} />
                                                        <AppText variant="label" color="primary" style={{ marginLeft: 2 }}>
                                                            Shared
                                                        </AppText>
                                                    </View>
                                                )}
                                            </View>
                                        }
                                        leftIcon={
                                            <View style={[styles.iconDot, { backgroundColor: item.type === 'income' ? '#E6FBF4' : '#FEE2E2' }]}>
                                                {item.type === 'income' ? (
                                                    <ArrowDownLeft size={16} color={colors.success} />
                                                ) : (
                                                    <ArrowUpRight size={16} color={colors.danger} />
                                                )}
                                            </View>
                                        }
                                        rightElement={
                                            <AmountText value={item.amount} type={item.type} weight="bold" />
                                        }
                                        onPress={() => handleOpenForm(item)}
                                        style={index === group.data.length - 1 ? { borderBottomWidth: 0 } : undefined}
                                    />
                                ))}
                            </AppCard>
                        </View>
                    ))
                ) : (
                    <EmptyState
                        title="No ledger items found"
                        description="Adjust your search criteria, pick another month, or post a new transaction."
                        buttonTitle="Post Transaction"
                        onButtonPress={() => handleOpenForm()}
                        style={{ marginTop: 40 }}
                    />
                )}
            </ScrollView>

            {/* Posting FAB Button */}
            <TouchableOpacity style={[styles.fab, { backgroundColor: colors.primary }]} onPress={() => handleOpenForm()}>
                <Plus color="#FFFFFF" size={24} />
            </TouchableOpacity>

            <TransactionForm
                isVisible={isFormVisible}
                onClose={handleCloseForm}
                onSuccess={fetchTransactions}
                initialData={editingTransaction}
            />
        </AppScreen>
    );
};

const styles = StyleSheet.create({
    flex: {
        flex: 1,
    },
    monthSelector: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
    },
    chevron: {
        padding: 6,
    },
    summaryContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
    },
    summaryItem: {
        flex: 1,
        alignItems: 'center',
    },
    summaryDivider: {
        width: 1,
        height: 24,
    },
    filterSection: {
        borderBottomWidth: 0,
    },
    searchBar: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 12,
        height: 44,
        marginBottom: 12,
    },
    searchInput: {
        flex: 1,
        fontSize: 14,
        paddingVertical: 8,
    },
    chipsScroll: {
        gap: 8,
        paddingVertical: 4,
    },
    chip: {
        paddingVertical: 6,
        paddingHorizontal: 14,
        borderRadius: 16,
        borderWidth: 1,
    },
    groupContainer: {
        paddingHorizontal: 16,
        marginTop: 16,
    },
    groupHeader: {
        marginBottom: 6,
        paddingHorizontal: 4,
    },
    groupCard: {
        paddingVertical: 0,
        paddingHorizontal: 16,
        marginVertical: 0,
    },
    rowSubtitle: {
        flexDirection: 'row',
        alignItems: 'center',
        marginTop: 2,
    },
    badgeRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconDot: {
        width: 36,
        height: 36,
        borderRadius: 18,
        alignItems: 'center',
        justifyContent: 'center',
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 10,
        elevation: 5,
    },
});
