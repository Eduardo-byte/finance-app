import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { PieChart } from 'react-native-gifted-charts';
import { ChevronLeft, ChevronRight, PieChart as PieIcon, BarChart3 } from 'lucide-react-native';
import { callEdgeFunction } from '../services/api';
import { StatCard } from '../components/dashboard/StatCard';

export const AnalyticsScreen = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [data, setData] = useState<any>(null);
    const [currentDate, setCurrentDate] = useState(new Date());

    const fetchAnalytics = async () => {
        setIsLoading(true);
        try {
            const month = (currentDate.getMonth() + 1).toString();
            const year = currentDate.getFullYear().toString();
            const result = await callEdgeFunction('get-analytics', 'GET', null, { month, year });
            setData(result);
        } catch (error) {
            console.error('Error fetching analytics:', error);
        } finally {
            setIsLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            fetchAnalytics();
        }, [currentDate])
    );

    const changeMonth = (offset: number) => {
        const newDate = new Date(currentDate);
        newDate.setMonth(newDate.getMonth() + offset);
        setCurrentDate(newDate);
    };

    const monthYear = currentDate.toLocaleString('default', { month: 'long', year: 'numeric' });

    if (isLoading && !data) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#2563eb" />
            </View>
        );
    }

    const pieData = data?.byCategory?.map((item: any) => ({
        value: item.value,
        color: item.color,
        text: item.name,
    })) || [];

    const naturePieData = data?.byNature?.map((item: any) => ({
        value: item.value,
        color: item.color,
        text: item.name,
    })) || [];

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>Spending Insights</Text>
                <View style={styles.monthSelector}>
                    <TouchableOpacity onPress={() => changeMonth(-1)}>
                        <ChevronLeft color="#0f172a" />
                    </TouchableOpacity>
                    <Text style={styles.monthText}>{monthYear}</Text>
                    <TouchableOpacity onPress={() => changeMonth(1)}>
                        <ChevronRight color="#0f172a" />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={styles.statsGrid}>
                <StatCard
                    label="Income"
                    value={data?.summary?.totalIncome || 0}
                    type="income"
                />
                <StatCard
                    label="Expenses"
                    value={data?.summary?.totalExpense || 0}
                    type="expense"
                />
            </View>

            <View style={styles.chartSection}>
                <View style={styles.sectionHeader}>
                    <PieIcon size={20} color="#10b981" />
                    <Text style={styles.sectionTitle}>Expenses by Category</Text>
                </View>

                {pieData.length > 0 ? (
                    <View style={styles.chartContainer}>
                        <PieChart
                            data={pieData}
                            donut
                            radius={120}
                            innerRadius={60}
                            showText
                            textColor="black"
                            textSize={10}
                            focusOnPress
                        />
                        <View style={styles.legendContainer}>
                            {data.byCategory.map((item: any, index: number) => (
                                <View key={index} style={styles.legendItem}>
                                    <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                                    <Text style={styles.legendLabel}>{item.name}</Text>
                                    <Text style={styles.legendValue}>${item.value.toFixed(2)}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                ) : (
                    <View style={styles.emptyChart}>
                        <Text style={styles.emptyText}>No expenses found for this month.</Text>
                    </View>
                )}
            </View>

            <View style={styles.chartSection}>
                <View style={styles.sectionHeader}>
                    <PieIcon size={20} color="#10b981" />
                    <Text style={styles.sectionTitle}>Expenses by Nature of Expense</Text>
                </View>

                {naturePieData.length > 0 ? (
                    <View style={styles.chartContainer}>
                        <PieChart
                            data={naturePieData}
                            donut
                            radius={120}
                            innerRadius={60}
                            showText
                            textColor="black"
                            textSize={10}
                            focusOnPress
                        />
                        <View style={styles.legendContainer}>
                            {data.byNature.map((item: any, index: number) => (
                                <View key={index} style={styles.legendItem}>
                                    <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                                    <Text style={styles.legendLabel}>{item.name}</Text>
                                    <Text style={styles.legendValue}>${item.value.toFixed(2)}</Text>
                                </View>
                            ))}
                        </View>
                    </View>
                ) : (
                    <View style={styles.emptyChart}>
                        <Text style={styles.emptyText}>No expenses found for this month.</Text>
                    </View>
                )}
            </View>

            <View style={styles.chartSection}>
                <View style={styles.sectionHeader}>
                    <BarChart3 size={20} color="#10b981" />
                    <Text style={styles.sectionTitle}>Net Balance</Text>
                </View>
                <StatCard
                    label="Net Savings"
                    value={data?.summary?.netBalance || 0}
                    type={data?.summary?.netBalance >= 0 ? 'income' : 'expense'}
                />
            </View>
            <View style={{ height: 40 }} />
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f8fafc',
    },
    header: {
        padding: 24,
        paddingBottom: 12,
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#0f172a',
        marginBottom: 16,
    },
    monthSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#ffffff',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    monthText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0f172a',
    },
    statsGrid: {
        flexDirection: 'row',
        paddingHorizontal: 24,
        gap: 12,
        marginBottom: 24,
    },
    chartSection: {
        backgroundColor: '#ffffff',
        marginHorizontal: 24,
        marginBottom: 24,
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 1,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0f172a',
    },
    chartContainer: {
        alignItems: 'center',
    },
    legendContainer: {
        width: '100%',
        marginTop: 24,
    },
    legendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    legendDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        marginRight: 8,
    },
    legendLabel: {
        flex: 1,
        fontSize: 14,
        color: '#64748b',
    },
    legendValue: {
        fontSize: 14,
        fontWeight: '600',
        color: '#0f172a',
    },
    emptyChart: {
        height: 150,
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyText: {
        color: '#64748b',
        fontStyle: 'italic',
    },
});
