import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { callEdgeFunction } from '../services/api';
import { Plus, ChevronLeft, ChevronRight } from 'lucide-react-native';
import { TransactionForm } from '../components/transactions/TransactionForm';

export const TransactionsScreen = () => {
    const [transactions, setTransactions] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<any | null>(null);
    const [selectedDate, setSelectedDate] = useState(new Date());

    const fetchTransactions = useCallback(async () => {
        try {
            const month = (selectedDate.getMonth() + 1).toString();
            const year = selectedDate.getFullYear().toString();
            const data = await callEdgeFunction('manage-transactions', 'GET', undefined, { month, year });
            setTransactions(data);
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

    const monthlyIncome = transactions
        .filter((t) => t.type === 'income')
        .reduce((acc, t) => acc + (t.amount || 0), 0);
    const monthlyExpenses = transactions
        .filter((t) => t.type === 'expense')
        .reduce((acc, t) => acc + (t.amount || 0), 0);
    const netBalance = monthlyIncome - monthlyExpenses;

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

    const renderItem = ({ item }: { item: any }) => (
        <TouchableOpacity style={styles.transactionItem} onPress={() => handleOpenForm(item)}>
            <View style={styles.leftContent}>
                <View style={[styles.typeIndicator, { backgroundColor: item.type === 'income' ? '#10b981' : '#ef4444' }]} />
                <View>
                    <Text style={styles.txTitle}>{item.note || 'Transaction'}</Text>
                    <Text style={styles.txSubtitle}>
                        {new Date(item.date).toLocaleDateString()} • {item.expense_nature || 'N/A'}
                    </Text>
                </View>
            </View>
            <Text style={[styles.txAmount, { color: item.type === 'income' ? '#10b981' : '#ef4444' }]}>
                {item.type === 'income' ? '+' : '-'}${Math.abs(item.amount).toFixed(2)}
            </Text>
        </TouchableOpacity>
    );

    return (
        <View style={styles.container}>
            <View style={styles.monthSelector}>
                <TouchableOpacity onPress={handlePrevMonth}>
                    <ChevronLeft color="#1e293b" size={24} />
                </TouchableOpacity>
                <Text style={styles.monthText}>
                    {selectedDate.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}
                </Text>
                <TouchableOpacity onPress={handleNextMonth}>
                    <ChevronRight color="#1e293b" size={24} />
                </TouchableOpacity>
            </View>

            <View style={styles.summaryContainer}>
                <View style={styles.summaryItem}>
                    <Text style={styles.summaryLabel}>Income</Text>
                    <Text style={[styles.summaryValue, { color: '#10b981' }]}>+${monthlyIncome.toFixed(2)}</Text>
                </View>
                <View style={styles.summaryItem}>
                    <Text style={styles.summaryLabel}>Expenses</Text>
                    <Text style={[styles.summaryValue, { color: '#ef4444' }]}>-${monthlyExpenses.toFixed(2)}</Text>
                </View>
                <View style={styles.summaryItem}>
                    <Text style={styles.summaryLabel}>Net</Text>
                    <Text style={[styles.summaryValue, { color: netBalance >= 0 ? '#10b981' : '#ef4444' }]}>
                        {netBalance >= 0 ? '+' : '-'}${Math.abs(netBalance).toFixed(2)}
                    </Text>
                </View>
            </View>

            <FlatList
                data={transactions}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                ListEmptyComponent={<Text style={styles.emptyText}>No transactions found for this month</Text>}
            />

            <TouchableOpacity style={styles.fab} onPress={() => handleOpenForm()}>
                <Plus color="#fff" size={24} />
            </TouchableOpacity>

            <TransactionForm
                isVisible={isFormVisible}
                onClose={handleCloseForm}
                onSuccess={fetchTransactions}
                initialData={editingTransaction}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    monthSelector: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    monthText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
    },
    summaryContainer: {
        flexDirection: 'row',
        padding: 16,
        backgroundColor: '#fff',
        marginBottom: 8,
        justifyContent: 'space-between',
    },
    summaryItem: {
        alignItems: 'center',
        flex: 1,
    },
    summaryLabel: {
        fontSize: 12,
        color: '#64748b',
        marginBottom: 4,
    },
    summaryValue: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    listContent: {
        padding: 16,
    },
    transactionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 1,
    },
    leftContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    typeIndicator: {
        width: 4,
        height: 32,
        borderRadius: 2,
        marginRight: 12,
    },
    txTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1e293b',
    },
    txSubtitle: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 2,
    },
    txAmount: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    emptyText: {
        textAlign: 'center',
        color: '#94a3b8',
        marginTop: 40,
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#2563eb',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
});
