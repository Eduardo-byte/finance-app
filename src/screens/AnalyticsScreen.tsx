import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { PieChart } from 'react-native-gifted-charts';
import { ChevronLeft, ChevronRight, PieChart as PieIcon, BarChart3, TrendingUp, Sparkles, FolderOpen, Heart } from 'lucide-react-native';
import { callEdgeFunction } from '../services/api';
import { useAppTheme } from '../theme';

// UI Components
import { AppScreen } from '../components/ui/AppScreen';
import { AppCard } from '../components/ui/AppCard';
import { AppText } from '../components/ui/AppText';
import { AppButton } from '../components/ui/AppButton';
import { AppSectionHeader } from '../components/ui/AppSectionHeader';
import { AppProgressBar } from '../components/ui/AppProgressBar';
import { AmountText } from '../components/ui/AmountText';
import { StatCard } from '../components/ui/StatCard';
import { EmptyState } from '../components/ui/EmptyState';

export const AnalyticsScreen = () => {
    const { colors, spacing, radius } = useAppTheme();
    const [isLoading, setIsLoading] = useState(true);
    const [data, setData] = useState<any>(null);
    const [currentDate, setCurrentDate] = useState(new Date());

    // Segment State
    const [activeTab, setActiveTab] = useState<'category' | 'nature'>('category');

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
            <View style={[styles.center, { backgroundColor: colors.background }]}>
                <ActivityIndicator size="large" color={colors.primary} />
                <AppText variant="body" color="textSecondary" style={{ marginTop: spacing.sm }}>
                    Compiling transactional trends...
                </AppText>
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

    const activePieData = activeTab === 'category' ? pieData : naturePieData;
    const activeRawData = activeTab === 'category' ? (data?.byCategory || []) : (data?.byNature || []);

    const totalIncome = data?.summary?.totalIncome || 0;
    const totalExpense = data?.summary?.totalExpense || 0;
    const netSavings = totalIncome - totalExpense;

    return (
        <AppScreen withSafeArea={true} scrollable={true} onRefresh={fetchAnalytics} refreshing={isLoading}>
            {/* Elegant Header with Month Picker */}
            <View style={[styles.header, { padding: spacing.md }]}>
                <View>
                    <AppText variant="screenTitle" weight="bold">
                        Analytics
                    </AppText>
                    <AppText variant="caption" color="textSecondary" style={{ marginTop: 2 }}>
                        Visualizing cash flow behaviors & distributions.
                    </AppText>
                </View>

                <View style={[styles.monthSelector, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.chevron}>
                        <ChevronLeft size={18} color={colors.textPrimary} />
                    </TouchableOpacity>
                    <AppText variant="caption" weight="bold">
                        {monthYear}
                    </AppText>
                    <TouchableOpacity onPress={() => changeMonth(1)} style={styles.chevron}>
                        <ChevronRight size={18} color={colors.textPrimary} />
                    </TouchableOpacity>
                </View>
            </View>

            <View style={{ paddingHorizontal: spacing.md, paddingBottom: 60 }}>
                {/* Stats Summary cards */}
                <View style={[styles.statsGrid, { marginBottom: spacing.md }]}>
                    <StatCard label="Total Income" value={totalIncome} type="income" />
                    <StatCard label="Total Expenses" value={totalExpense} type="expense" />
                </View>

                <AppCard variant="elevated" style={styles.savingsCard}>
                    <AppText variant="caption" color="textSecondary" weight="medium" style={{ textTransform: 'uppercase' }}>
                        Net Savings / Cash Left
                    </AppText>
                    <AmountText value={netSavings} type={netSavings >= 0 ? 'positive' : 'negative'} variant="sectionTitle" weight="bold" style={{ marginTop: 2 }} />
                </AppCard>

                {/* Tab Segment Selector */}
                <View style={[styles.segmentContainer, { backgroundColor: colors.surfaceMuted, borderRadius: radius.md }]}>
                    <TouchableOpacity
                        style={[
                            styles.segmentButton,
                            activeTab === 'category' && { backgroundColor: colors.surface, ...radius },
                        ]}
                        onPress={() => setActiveTab('category')}
                        activeOpacity={0.8}
                    >
                        <FolderOpen size={16} color={activeTab === 'category' ? colors.primary : colors.textSecondary} style={{ marginRight: 6 }} />
                        <AppText variant="caption" weight="bold" color={activeTab === 'category' ? 'primary' : 'textSecondary'}>
                            By Category
                        </AppText>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.segmentButton,
                            activeTab === 'nature' && { backgroundColor: colors.surface, ...radius },
                        ]}
                        onPress={() => setActiveTab('nature')}
                        activeOpacity={0.8}
                    >
                        <TrendingUp size={16} color={activeTab === 'nature' ? colors.primary : colors.textSecondary} style={{ marginRight: 6 }} />
                        <AppText variant="caption" weight="bold" color={activeTab === 'nature' ? 'primary' : 'textSecondary'}>
                            By Nature
                        </AppText>
                    </TouchableOpacity>
                </View>

                {/* Visual Chart Section Card */}
                <AppCard variant="elevated" style={styles.chartCard}>
                    <View style={styles.chartHeader}>
                        <PieIcon size={18} color={colors.primary} />
                        <AppText variant="cardTitle" weight="bold" style={{ marginLeft: spacing.xs }}>
                            Spending Breakdown
                        </AppText>
                    </View>

                    {activePieData.length > 0 ? (
                        <View style={styles.chartContainer}>
                            <View style={styles.chartWrap}>
                                <PieChart
                                    data={activePieData}
                                    donut
                                    radius={90}
                                    innerRadius={50}
                                    innerCircleColor={colors.surface}
                                    showText={false}
                                    focusOnPress
                                />
                                <View style={styles.chartCenterText}>
                                    <AppText variant="label" weight="bold" color="textSecondary" align="center">
                                        TOTAL
                                    </AppText>
                                    <AmountText value={totalExpense} showSign={false} variant="cardTitle" weight="bold" style={{ textAlign: 'center' }} />
                                </View>
                            </View>

                            {/* Polished Legends aligned beautifully */}
                            <View style={[styles.legendList, { marginTop: spacing.md }]}>
                                {activeRawData.map((item: any, index: number) => {
                                    const percent = totalExpense > 0 ? (item.value / totalExpense) * 100 : 0;
                                    return (
                                        <View key={index} style={[styles.legendRow, { borderBottomColor: colors.border }]}>
                                            <View style={styles.legendLeft}>
                                                <View style={[styles.legendDot, { backgroundColor: item.color }]} />
                                                <AppText variant="caption" weight="medium" style={{ marginLeft: spacing.sm }}>
                                                    {item.name}
                                                </AppText>
                                            </View>
                                            <View style={styles.legendRight}>
                                                <AmountText value={item.value} showSign={false} variant="caption" weight="bold" />
                                                <AppText variant="label" color="textSecondary" style={{ marginLeft: spacing.xs }}>
                                                    ({percent.toFixed(1)}%)
                                                </AppText>
                                            </View>
                                        </View>
                                    );
                                })}
                            </View>
                        </View>
                    ) : (
                        <EmptyState
                            title="No expenses tracked"
                            description="Add transactions to view category ratios and expense nature breakdown graphs."
                            style={{ marginVertical: 30 }}
                        />
                    )}
                </AppCard>
            </View>
        </AppScreen>
    );
};

const styles = StyleSheet.create({
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    monthSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 16,
        paddingHorizontal: 8,
        paddingVertical: 4,
    },
    chevron: {
        padding: 4,
    },
    statsGrid: {
        flexDirection: 'row',
        gap: 8,
    },
    savingsCard: {
        marginVertical: 0,
        marginBottom: 16,
    },
    segmentContainer: {
        flexDirection: 'row',
        padding: 4,
        marginBottom: 16,
    },
    segmentButton: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 10,
    },
    chartCard: {
        marginVertical: 0,
    },
    chartHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    chartContainer: {
        alignItems: 'center',
        width: '100%',
    },
    chartWrap: {
        position: 'relative',
        justifyContent: 'center',
        alignItems: 'center',
    },
    chartCenterText: {
        position: 'absolute',
        alignItems: 'center',
        justifyContent: 'center',
    },
    legendList: {
        width: '100%',
    },
    legendRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 10,
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    legendLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    legendDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
    },
    legendRight: {
        flexDirection: 'row',
        alignItems: 'center',
    },
});
