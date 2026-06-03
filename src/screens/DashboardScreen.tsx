import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { StatCard } from '../components/dashboard/StatCard';
import { callEdgeFunction } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';

interface DashboardData {
    totalBalance: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    recentTransactions: any[];
}

export const DashboardScreen = () => {
    const [data, setData] = useState<DashboardData | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const user = useAuthStore((state) => state.user);

    const fetchDashboardData = useCallback(async () => {
        try {
            const result = await callEdgeFunction('dashboard-stats', 'GET');
            setData(result);
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
        }
    }, []);

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchDashboardData();
        setRefreshing(false);
    };

    useFocusEffect(
        useCallback(() => {
            fetchDashboardData();
        }, [fetchDashboardData])
    );

    if (!data) {
        return (
            <View style={styles.loadingContainer}>
                <Text>Loading Dashboard...</Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            <View style={styles.header}>
                <Text style={styles.greeting}>Hello, {user?.email?.split('@')[0]}</Text>
                <Text style={styles.date}>{new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</Text>
            </View>

            <View style={styles.statsContainer}>
                <StatCard label="Total Balance" value={data.totalBalance} />
            </View>

            <View style={styles.row}>
                <StatCard label="Income" value={data.monthlyIncome} type="income" />
                <StatCard label="Expenses" value={data.monthlyExpenses} type="expense" />
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Recent Transactions</Text>
                {data.recentTransactions.length > 0 ? (
                    data.recentTransactions.map((tx) => (
                        <View key={tx.id} style={styles.transactionItem}>
                            <View>
                                <Text style={styles.txTitle}>{tx.note || tx.categories?.name || 'Transaction'}</Text>
                                <Text style={styles.txDate}>{new Date(tx.date).toLocaleDateString()}</Text>
                            </View>
                            <Text style={[styles.txAmount, { color: tx.type === 'income' ? '#10b981' : '#ef4444' }]}>
                                {tx.type === 'income' ? '+' : '-'}${Math.abs(tx.amount).toFixed(2)}
                            </Text>
                        </View>
                    ))
                ) : (
                    <Text style={styles.emptyText}>No recent transactions</Text>
                )}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
    },
    header: {
        padding: 24,
        backgroundColor: '#ffffff',
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    greeting: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0f172a',
    },
    date: {
        fontSize: 14,
        color: '#64748b',
        marginTop: 4,
    },
    statsContainer: {
        padding: 16,
    },
    row: {
        flexDirection: 'row',
        paddingHorizontal: 12,
        marginBottom: 16,
    },
    section: {
        padding: 24,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0f172a',
        marginBottom: 16,
    },
    transactionItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#ffffff',
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 1,
    },
    txTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0f172a',
    },
    txDate: {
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
        marginTop: 20,
    },
});
