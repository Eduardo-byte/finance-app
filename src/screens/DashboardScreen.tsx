import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Sun, Moon, LogOut } from 'lucide-react-native';
import { StatCard } from '../components/dashboard/StatCard';
import { callEdgeFunction } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useThemeStore } from '../store/useThemeStore';

interface DashboardData {
    totalBalance: number;
    monthlyIncome: number;
    monthlyExpenses: number;
    recentTransactions: any[];
    safeToSpend?: number;
    budgetHealth?: number;
    insights?: string[];
    upcomingBills?: any[];
}

export const DashboardScreen = () => {
    const [data, setData] = useState<DashboardData | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const user = useAuthStore((state) => state.user);
    const signOut = useAuthStore((state) => state.signOut);
    const { isDarkMode, toggleTheme } = useThemeStore();

    const themeBg = isDarkMode ? '#090d16' : '#f8fafc';
    const themeCardBg = isDarkMode ? '#111827' : '#ffffff';
    const themeBorder = isDarkMode ? '#1e293b' : '#e2e8f0';
    const themeTextColor = isDarkMode ? '#ffffff' : '#0f172a';
    const themeMutedText = isDarkMode ? '#94a3b8' : '#64748b';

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

    const handleLogout = async () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to log out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await signOut();
                        } catch (error: any) {
                            console.error('Logout failed:', error.message);
                        }
                    },
                },
            ]
        );
    };

    useFocusEffect(
        useCallback(() => {
            fetchDashboardData();
        }, [fetchDashboardData])
    );

    if (!data) {
        return (
            <View style={[styles.loadingContainer, { backgroundColor: themeBg }]}>
                <Text style={{ color: themeTextColor }}>Loading Dashboard...</Text>
            </View>
        );
    }

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: themeBg }]}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            <View style={[styles.header, { backgroundColor: isDarkMode ? '#090d16' : '#ffffff', borderBottomColor: themeBorder }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <View>
                        <Text style={[styles.greeting, { color: themeTextColor }]}>Hello, {user?.email?.split('@')[0]}</Text>
                        <Text style={[styles.date, { color: themeMutedText }]}>{new Date().toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', gap: 16, alignItems: 'center' }}>
                        <TouchableOpacity onPress={toggleTheme}>
                            {isDarkMode ? (
                                <Sun color="#10b981" size={24} />
                            ) : (
                                <Moon color="#10b981" size={24} />
                            )}
                        </TouchableOpacity>
                        <TouchableOpacity onPress={handleLogout}>
                            <LogOut color="#ef4444" size={24} />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>

            {/* Safe to Spend Hero Section */}
            <View style={styles.statsContainer}>
                <View style={[styles.safeToSpendCard, { backgroundColor: isDarkMode ? '#111827' : '#f0fdf4', borderColor: isDarkMode ? '#1e293b' : '#bbf7d0' }]}>
                    <Text style={[styles.safeToSpendLabel, { color: '#10b981' }]}>Safe To Spend 🟢</Text>
                    <Text style={[styles.safeToSpendValue, { color: themeTextColor }]}>
                        ${data.safeToSpend !== undefined ? data.safeToSpend.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '0.00'}
                    </Text>
                    <Text style={[styles.safeToSpendMuted, { color: themeMutedText }]}>
                        This is what you have left to spend after bills, subscriptions, and monthly budget limits.
                    </Text>
                </View>
            </View>

            {/* Balances summary */}
            <View style={styles.statsContainer}>
                <StatCard label="Total Balance" value={data.totalBalance} />
            </View>

            <View style={styles.row}>
                <StatCard label="Income" value={data.monthlyIncome} type="income" />
                <StatCard label="Expenses" value={data.monthlyExpenses} type="expense" />
            </View>

            {/* Budget Health Score */}
            <View style={styles.statsContainer}>
                <View style={[styles.healthCard, { backgroundColor: themeCardBg, borderColor: themeBorder }]}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <Text style={[styles.healthLabel, { color: themeTextColor }]}>Budget Health Score</Text>
                        <Text style={[styles.healthValueText, { color: '#10b981' }]}>{data.budgetHealth}/100</Text>
                    </View>
                    <View style={[styles.progressBarBg, { backgroundColor: isDarkMode ? '#1e293b' : '#e2e8f0' }]}>
                        <View style={[styles.progressBarFill, { width: `${data.budgetHealth || 100}%`, backgroundColor: '#10b981' }]} />
                    </View>
                </View>
            </View>

            {/* Smart Insights List */}
            {data.insights && data.insights.length > 0 && (
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: themeTextColor }]}>Smart Insights 💡</Text>
                    {data.insights.map((insight, idx) => (
                        <View key={idx} style={[styles.insightCard, { backgroundColor: themeCardBg, borderColor: themeBorder }]}>
                            <Text style={[styles.insightText, { color: themeTextColor }]}>{insight}</Text>
                        </View>
                    ))}
                </View>
            )}

            {/* Upcoming Bills horizontal carousel */}
            {data.upcomingBills && data.upcomingBills.length > 0 && (
                <View style={styles.section}>
                    <Text style={[styles.sectionTitle, { color: themeTextColor }]}>Upcoming Bills 📅</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingVertical: 4 }}>
                        {data.upcomingBills.map((bill) => (
                            <View key={bill.id} style={[styles.billCard, { backgroundColor: themeCardBg, borderColor: themeBorder }]}>
                                <Text style={[styles.billName, { color: themeTextColor }]} numberOfLines={1}>{bill.name}</Text>
                                <Text style={[styles.billDueDate, { color: themeMutedText }]}>Due: {new Date(bill.dueDate).toLocaleDateString()}</Text>
                                <Text style={styles.billAmount}>-${Math.abs(bill.amount).toFixed(2)}</Text>
                            </View>
                        ))}
                    </ScrollView>
                </View>
            )}

            {/* Recent transactions */}
            <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: themeTextColor }]}>Recent Transactions</Text>
                {data.recentTransactions.length > 0 ? (
                    data.recentTransactions.map((tx) => (
                        <View key={tx.id} style={[styles.transactionItem, { backgroundColor: themeCardBg, borderColor: themeBorder }]}>
                            <View>
                                <Text style={[styles.txTitle, { color: themeTextColor }]}>{tx.note || tx.categories?.name || 'Transaction'}</Text>
                                <Text style={[styles.txDate, { color: themeMutedText }]}>{new Date(tx.date).toLocaleDateString()}</Text>
                            </View>
                            <Text style={[styles.txAmount, { color: tx.type === 'income' ? '#10b981' : '#ef4444' }]}>
                                {tx.type === 'income' ? '+' : '-'}${Math.abs(tx.amount).toFixed(2)}
                            </Text>
                        </View>
                    ))
                ) : (
                    <Text style={[styles.emptyText, { color: themeMutedText }]}>No recent transactions</Text>
                )}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    safeToSpendCard: {
        padding: 20,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 8,
    },
    safeToSpendLabel: {
        fontSize: 13,
        fontWeight: 'bold',
        textTransform: 'uppercase',
        marginBottom: 6,
    },
    safeToSpendValue: {
        fontSize: 32,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    safeToSpendMuted: {
        fontSize: 12,
        lineHeight: 18,
    },
    healthCard: {
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        marginBottom: 8,
    },
    healthLabel: {
        fontSize: 14,
        fontWeight: 'bold',
    },
    healthValueText: {
        fontSize: 18,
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
    insightCard: {
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        marginBottom: 8,
    },
    insightText: {
        fontSize: 14,
        lineHeight: 20,
    },
    billCard: {
        padding: 14,
        borderRadius: 12,
        borderWidth: 1,
        width: 150,
    },
    billName: {
        fontSize: 14,
        fontWeight: 'bold',
        marginBottom: 4,
    },
    billDueDate: {
        fontSize: 12,
        marginBottom: 8,
    },
    billAmount: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#ef4444',
    },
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
