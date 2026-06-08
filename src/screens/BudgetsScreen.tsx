import React, { useState, useCallback } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, Modal, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Plus, Flame, CheckCircle, AlertTriangle, TrendingUp, Sparkles, PlusCircle, Trash2, Edit2 } from 'lucide-react-native';
import { supabase } from '../services/supabase';
import { callEdgeFunction } from '../services/api';
import { useAppTheme } from '../theme';
import { AppScreen } from '../components/ui/AppScreen';
import { AppCard } from '../components/ui/AppCard';
import { AppText } from '../components/ui/AppText';
import { AppButton } from '../components/ui/AppButton';
import { AppProgressBar } from '../components/ui/AppProgressBar';
import { AppBadge } from '../components/ui/AppBadge';
import { AmountText } from '../components/ui/AmountText';
import { EmptyState } from '../components/ui/EmptyState';
import { Input } from '../components/ui/Input';
import { PageAiInsight } from '../components/ui/PageAiInsight';
import { AiHeaderButton } from '../components/ui/AiHeaderButton';

interface Budget {
    id: string;
    amount: number;
    category_id: string;
    month: number;
    year: number;
    categories: {
        name: string;
    };
}

export const BudgetsScreen = () => {
    const { colors, spacing, radius } = useAppTheme();
    const [isLoading, setIsLoading] = useState(true);
    const [budgets, setBudgets] = useState<Budget[]>([]);
    const [transactions, setTransactions] = useState<any[]>([]);
    const [categories, setCategories] = useState<any[]>([]);
    const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
    const [editingBudget, setEditingBudget] = useState<Budget | null>(null);

    // Modal Form States
    const [selectedCategory, setSelectedCategory] = useState('');
    const [budgetAmount, setBudgetAmount] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [isAddingCategory, setIsAddingCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [isCreatingCategory, setIsCreatingCategory] = useState(false);

    const currentDate = new Date();
    const currentMonth = currentDate.getMonth() + 1;
    const currentYear = currentDate.getFullYear();

    const loadData = useCallback(async () => {
        setIsLoading(true);
        try {
            // 1. Fetch budgets for the current user
            const budgetsData = await callEdgeFunction('manage-budgets', 'GET');

            // 2. Fetch user categories to let them create new budgets
            const { data: cats } = await supabase
                .from('categories')
                .select('*')
                .eq('type', 'expense')
                .order('name');

            // 3. Fetch transactions for the current month/year to calculate spent amounts
            const txs = await callEdgeFunction('manage-transactions', 'GET', undefined, {
                month: currentMonth.toString(),
                year: currentYear.toString(),
            });

            setBudgets(budgetsData || []);
            setCategories(cats || []);
            setTransactions(txs || []);
        } catch (error) {
            console.error('Error loading budgets data:', error);
            Alert.alert('Error', 'Failed to load budgets. Please try again.');
        } finally {
            setIsLoading(false);
        }
    }, [currentMonth, currentYear]);

    useFocusEffect(
        useCallback(() => {
            loadData();
        }, [loadData])
    );

    const handleCreateCategory = async () => {
        if (!newCategoryName.trim()) {
            Alert.alert('Error', 'Please enter a category name');
            return;
        }

        setIsCreatingCategory(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data, error } = await supabase
                    .from('categories')
                    .insert({
                        name: newCategoryName.trim(),
                        user_id: user.id,
                        type: 'expense'
                    })
                    .select()
                    .single();

                if (error) {
                    Alert.alert('Error', error.message);
                } else if (data) {
                    setCategories(prev => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
                    setSelectedCategory(data.id);
                    setNewCategoryName('');
                    setIsAddingCategory(false);
                    Alert.alert('Success', `Category "${data.name}" added successfully!`);
                }
            }
        } catch (error: any) {
            Alert.alert('Error', error.message);
        } finally {
            setIsCreatingCategory(false);
        }
    };

    const handleOpenEditModal = (budget: Budget) => {
        setEditingBudget(budget);
        setSelectedCategory(budget.category_id);
        setBudgetAmount(budget.amount.toString());
        setIsCreateModalVisible(true);
    };

    const handleOpenCreateModal = () => {
        setEditingBudget(null);
        setSelectedCategory('');
        setBudgetAmount('');
        setIsCreateModalVisible(true);
    };

    const handleDeleteBudget = async () => {
        if (!editingBudget) return;

        Alert.alert(
            'Delete Budget Limit',
            `Are you sure you want to delete the budget limit for "${editingBudget.categories?.name || 'this category'}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        setIsSaving(true);
                        try {
                            await callEdgeFunction('manage-budgets', 'DELETE', {
                                id: editingBudget.id,
                            });
                            Alert.alert('Deleted', 'Budget limit removed successfully.');
                            setIsCreateModalVisible(false);
                            setBudgetAmount('');
                            setSelectedCategory('');
                            setEditingBudget(null);
                            loadData();
                        } catch (error: any) {
                            console.error('Error deleting budget:', error);
                            Alert.alert('Error', error.message || 'Failed to delete budget.');
                        } finally {
                            setIsSaving(false);
                        }
                    },
                },
            ]
        );
    };

    const handleSaveBudget = async () => {
        if (!selectedCategory) {
            Alert.alert('Selection Required', 'Please select a category.');
            return;
        }
        const parsedAmount = parseFloat(budgetAmount);
        if (isNaN(parsedAmount) || parsedAmount <= 0) {
            Alert.alert('Invalid Amount', 'Please enter a valid amount greater than 0.');
            return;
        }

        setIsSaving(true);
        try {
            if (editingBudget) {
                await callEdgeFunction('manage-budgets', 'PUT', {
                    id: editingBudget.id,
                    amount: parsedAmount,
                });
                Alert.alert('Success', 'Budget updated successfully!');
            } else {
                await callEdgeFunction('manage-budgets', 'POST', {
                    category_id: selectedCategory,
                    amount: parsedAmount,
                    month: currentMonth,
                    year: currentYear,
                });
                Alert.alert('Success', 'Budget set successfully!');
            }
            setIsCreateModalVisible(false);
            setBudgetAmount('');
            setSelectedCategory('');
            setEditingBudget(null);
            loadData();
        } catch (error: any) {
            console.error('Error saving budget:', error);
            Alert.alert('Error', error.message || 'Failed to save budget.');
        } finally {
            setIsSaving(false);
        }
    };

    // Calculation Helper variables
    const daysInMonth = new Date(currentYear, currentMonth, 0).getDate();
    const currentDay = currentDate.getDate();
    const daysRemaining = Math.max(1, daysInMonth - currentDay + 1);

    const renderBudgetCard = ({ item }: { item: Budget }) => {
        // Calculate spent amount from transactions
        const categoryTransactions = transactions.filter(
            (tx) => tx.category_id === item.category_id && tx.type === 'expense'
        );
        const spent = categoryTransactions.reduce((acc, tx) => acc + (tx.amount || 0), 0);
        const remaining = item.amount - spent;
        const progress = item.amount > 0 ? spent / item.amount : 0;

        // Calculate daily allowance leftover
        const dailyLeft = remaining > 0 ? remaining / daysRemaining : 0;

        // Status Determination
        let status: 'good' | 'warning' | 'danger' = 'good';
        let statusLabel = 'On Track';
        let badgeVariant: 'success' | 'warning' | 'danger' = 'success';
        let statusIcon = <CheckCircle size={16} color={colors.success} />;

        if (progress > 1.0) {
            status = 'danger';
            statusLabel = 'Over Budget';
            badgeVariant = 'danger';
            statusIcon = <Flame size={16} color={colors.danger} />;
        } else if (progress > 0.8) {
            status = 'warning';
            statusLabel = 'Near Limit';
            badgeVariant = 'warning';
            statusIcon = <AlertTriangle size={16} color={colors.warning} />;
        }

        return (
            <TouchableOpacity onPress={() => handleOpenEditModal(item)} activeOpacity={0.85}>
                <AppCard variant="elevated" accentBorder={badgeVariant} style={styles.card}>
                    <View style={styles.cardHeader}>
                        <View style={styles.titleWithIcon}>
                            <AppText variant="cardTitle" weight="bold">
                                {item.categories?.name || 'Category'}
                            </AppText>
                        </View>
                        <View style={styles.badgeContainer}>
                            {statusIcon}
                            <AppText variant="caption" weight="semibold" color={badgeVariant} style={{ marginLeft: 4 }}>
                                {statusLabel}
                            </AppText>
                        </View>
                    </View>

                    <View style={styles.pricingRow}>
                        <View>
                            <AppText variant="caption" color="textSecondary">
                                Spent / Limit
                            </AppText>
                            <View style={styles.amounts}>
                                <AmountText value={spent} showSign={false} weight="bold" />
                                <AppText variant="body" color="textSecondary">
                                    {' '}of{' '}
                                </AppText>
                                <AmountText value={item.amount} showSign={false} style={{ color: colors.textSecondary }} weight="medium" />
                            </View>
                        </View>

                        <View style={styles.remainingAmount}>
                            <AppText variant="caption" color="textSecondary" align="right">
                                Remaining
                            </AppText>
                            <AmountText value={remaining} showSign={remaining < 0} type={remaining >= 0 ? 'positive' : 'negative'} weight="bold" />
                        </View>
                    </View>

                    <AppProgressBar progress={progress} autoColor style={styles.progress} />

                    <View style={styles.footerRow}>
                        <AppText variant="caption" color="textSecondary">
                            {categoryTransactions.length} transaction{categoryTransactions.length === 1 ? '' : 's'}
                        </AppText>
                        {remaining > 0 && (
                            <View style={styles.allowanceContainer}>
                                <Sparkles size={12} color={colors.accent} />
                                <AppText variant="caption" weight="medium" color="accent" style={{ marginLeft: 4 }}>
                                    ${dailyLeft.toFixed(2)}/day left
                                </AppText>
                            </View>
                        )}
                    </View>
                </AppCard>
            </TouchableOpacity>
        );
    };

    // Filter categories that do NOT have a budget yet
    const unbudgetedCategories = categories.filter(
        (cat) => !budgets.some((b) => b.category_id === cat.id)
    );

    return (
        <AppScreen withSafeArea={true} scrollable={false}>
            {isLoading ? (
                <View style={styles.loading}>
                    <ActivityIndicator size="large" color={colors.primary} />
                    <AppText variant="body" color="textSecondary" style={{ marginTop: spacing.sm }}>
                        Calculating Budgets & Spent metrics...
                    </AppText>
                </View>
            ) : budgets.length > 0 ? (
                <View style={styles.container}>
                    <FlatList
                        data={budgets}
                        keyExtractor={(item) => item.id}
                        renderItem={renderBudgetCard}
                        contentContainerStyle={[styles.list, { padding: spacing.md }]}
                        showsVerticalScrollIndicator={false}
                        ListHeaderComponent={
                            <View style={styles.header}>
                                <View style={styles.headerRow}>
                                    <View style={{ flex: 1 }}>
                                        <AppText variant="screenTitle" weight="bold">
                                            Budgets
                                        </AppText>
                                        <AppText variant="caption" color="textSecondary" style={{ marginTop: spacing.xs, marginBottom: spacing.sm }}>
                                            Control your expenditures category by category.
                                        </AppText>
                                    </View>
                                    <AiHeaderButton />
                                </View>
                                <PageAiInsight type="budgets" />
                            </View>
                        }
                        ListFooterComponent={
                            unbudgetedCategories.length > 0 ? (
                                <View style={[styles.unbudgetedContainer, { marginTop: spacing.lg }]}>
                                    <AppText variant="sectionTitle" weight="bold" style={{ marginBottom: spacing.xs }}>
                                        Unbudgeted Categories
                                    </AppText>
                                    <AppText variant="caption" color="textSecondary" style={{ marginBottom: spacing.md }}>
                                        Set limit caps on these categories to control spending.
                                    </AppText>
                                    <View style={styles.chipsRow}>
                                        {unbudgetedCategories.map((cat) => (
                                            <TouchableOpacity
                                                key={cat.id}
                                                style={[styles.unbudgetedChip, { borderColor: colors.border }]}
                                                onPress={() => {
                                                    setSelectedCategory(cat.id);
                                                    setEditingBudget(null);
                                                    setBudgetAmount('');
                                                    setIsCreateModalVisible(true);
                                                }}
                                            >
                                                <PlusCircle size={14} color={colors.primary} style={{ marginRight: 6 }} />
                                                <AppText variant="caption" weight="medium">
                                                    {cat.name}
                                                </AppText>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                </View>
                            ) : null
                        }
                    />
                    <TouchableOpacity
                        style={[styles.fab, { backgroundColor: colors.primary }]}
                        onPress={handleOpenCreateModal}
                    >
                        <Plus color="#FFFFFF" size={24} />
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={{ flex: 1, padding: spacing.md }}>
                    <View style={styles.headerRow}>
                        <View style={{ flex: 1 }}>
                            <AppText variant="screenTitle" weight="bold">
                                Budgets
                            </AppText>
                            <AppText variant="caption" color="textSecondary" style={{ marginTop: spacing.xs, marginBottom: spacing.sm }}>
                                Control your expenditures category by category.
                            </AppText>
                        </View>
                        <AiHeaderButton />
                    </View>
                    <PageAiInsight type="budgets" />
                    <EmptyState
                        title="No active budgets set"
                        description="Reduces financial anxiety and lets you save more. Create your first category limit today."
                        icon={<TrendingUp size={48} color={colors.primary} />}
                        buttonTitle="Set Monthly Budget"
                        onButtonPress={handleOpenCreateModal}
                    />
                </View>
            )}

            {/* Budget Creator Modal */}
            <Modal visible={isCreateModalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs }}>
                            <AppText variant="sectionTitle" weight="bold">
                                {editingBudget ? 'Edit Category Budget' : 'Set Category Budget'}
                            </AppText>
                            {editingBudget && (
                                <TouchableOpacity onPress={handleDeleteBudget} style={{ padding: 4 }}>
                                    <Trash2 color={colors.danger} size={20} />
                                </TouchableOpacity>
                            )}
                        </View>
                        <AppText variant="caption" color="textSecondary" style={{ marginBottom: spacing.md }}>
                            Set your limit cap for {currentDate.toLocaleString(undefined, { month: 'long' })} {currentYear}.
                        </AppText>

                        {editingBudget ? (
                            <View style={{ marginBottom: spacing.md }}>
                                <AppText variant="caption" weight="bold" color="textSecondary" style={{ marginBottom: spacing.xs }}>
                                    Category
                                </AppText>
                                <View style={[styles.catOption, { borderColor: colors.border, backgroundColor: colors.surfaceMuted, alignSelf: 'flex-start' }]}>
                                    <AppText variant="caption" weight="bold" color="primary">
                                        {editingBudget.categories?.name}
                                    </AppText>
                                </View>
                            </View>
                        ) : (
                            <>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: spacing.xs }}>
                                    <AppText variant="caption" weight="bold" color="textSecondary">
                                        Category
                                    </AppText>
                                    <TouchableOpacity onPress={() => setIsAddingCategory(!isAddingCategory)}>
                                        <AppText variant="caption" weight="bold" color="primary">
                                            {isAddingCategory ? 'Select Existing' : '+ Add New Category'}
                                        </AppText>
                                    </TouchableOpacity>
                                </View>

                                {isAddingCategory ? (
                                    <View style={{ marginBottom: spacing.md }}>
                                        <Input
                                            placeholder="e.g. Dining Out"
                                            value={newCategoryName}
                                            onChangeText={setNewCategoryName}
                                        />
                                        <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs }}>
                                            <AppButton
                                                title="Cancel"
                                                variant="outline"
                                                onPress={() => {
                                                    setIsAddingCategory(false);
                                                    setNewCategoryName('');
                                                }}
                                                style={{ flex: 1 }}
                                            />
                                            <AppButton
                                                title="Save"
                                                onPress={handleCreateCategory}
                                                isLoading={isCreatingCategory}
                                                style={{ flex: 1 }}
                                            />
                                        </View>
                                    </View>
                                ) : (
                                    <View style={styles.categorySelectRow}>
                                        {categories.map((cat) => {
                                            const isSelected = selectedCategory === cat.id;
                                            return (
                                                <TouchableOpacity
                                                    key={cat.id}
                                                    style={[
                                                        styles.catOption,
                                                        {
                                                            borderColor: isSelected ? colors.primary : colors.border,
                                                            backgroundColor: isSelected ? colors.surfaceMuted : colors.surface,
                                                        },
                                                    ]}
                                                    onPress={() => setSelectedCategory(cat.id)}
                                                >
                                                    <AppText variant="caption" weight={isSelected ? 'bold' : 'regular'} color={isSelected ? 'primary' : 'textPrimary'}>
                                                        {cat.name}
                                                    </AppText>
                                                </TouchableOpacity>
                                            );
                                        })}
                                    </View>
                                )}
                            </>
                        )}

                        <Input
                            label="Monthly Limit Amount ($)"
                            placeholder="e.g. 350.00"
                            keyboardType="numeric"
                            value={budgetAmount}
                            onChangeText={setBudgetAmount}
                        />

                        <View style={styles.modalButtons}>
                            <AppButton
                                title="Cancel"
                                variant="outline"
                                onPress={() => {
                                    setIsCreateModalVisible(false);
                                    setBudgetAmount('');
                                    setSelectedCategory('');
                                    setIsAddingCategory(false);
                                    setNewCategoryName('');
                                    setEditingBudget(null);
                                }}
                                style={{ flex: 1, marginRight: spacing.sm }}
                            />
                            <AppButton
                                title={editingBudget ? 'Update Budget' : 'Set Budget'}
                                onPress={handleSaveBudget}
                                isLoading={isSaving}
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
    loading: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    container: {
        flex: 1,
        position: 'relative',
    },
    list: {
        paddingBottom: 100,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
    },
    header: {
        marginBottom: 20,
    },
    card: {
        marginBottom: 16,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 12,
    },
    titleWithIcon: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    badgeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    pricingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-end',
        marginBottom: 10,
    },
    amounts: {
        flexDirection: 'row',
        alignItems: 'baseline',
        marginTop: 2,
    },
    remainingAmount: {
        alignItems: 'flex-end',
    },
    progress: {
        marginVertical: 8,
    },
    footerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 6,
    },
    allowanceContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    unbudgetedContainer: {
        paddingHorizontal: 4,
    },
    chipsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    unbudgetedChip: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 20,
        paddingVertical: 6,
        paddingHorizontal: 12,
        marginBottom: 6,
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
    categorySelectRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 16,
    },
    catOption: {
        borderWidth: 1,
        borderRadius: 16,
        paddingVertical: 8,
        paddingHorizontal: 14,
    },
    modalButtons: {
        flexDirection: 'row',
        marginTop: 20,
    },
});
