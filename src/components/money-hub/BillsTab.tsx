import React, { useState, useCallback } from 'react';
import { View, StyleSheet, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../services/supabase';
import { Calendar, AlertTriangle } from 'lucide-react-native';
import { useAppTheme } from '../../theme';

// UI Components
import { AppCard } from '../ui/AppCard';
import { AppText } from '../ui/AppText';
import { AppSectionHeader } from '../ui/AppSectionHeader';
import { AmountText } from '../ui/AmountText';
import { EmptyState } from '../ui/EmptyState';

export const BillsTab = () => {
    const { colors, spacing, radius } = useAppTheme();
    const [isLoading, setIsLoading] = useState(true);
    const [bills, setBills] = useState<any[]>([]);

    const fetchBills = useCallback(async () => {
        setIsLoading(true);
        try {
            // Fetch recurring transactions from the database
            const { data, error } = await supabase.from('recurring_transactions').select('*');
            if (!error && data) {
                setBills(data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useFocusEffect(useCallback(() => { fetchBills(); }, [fetchBills]));

    if (isLoading) return <View style={styles.loading}><ActivityIndicator size="small" color={colors.primary} /></View>;

    return (
        <View style={styles.container}>
            <AppSectionHeader title="Monthly Bills & Subscriptions 📅" onActionPress={() => {}} />
            {bills.length > 0 ? (
                bills.map((bill) => (
                    <AppCard key={bill.id} variant="default" style={styles.card}>
                        <View style={styles.row}>
                            <View style={styles.iconContainer}>
                                <Calendar size={18} color={colors.primary} />
                            </View>
                            <View style={{ flex: 1, marginLeft: spacing.sm }}>
                                <AppText variant="body" weight="bold">{bill.note || 'Recurring Bill'}</AppText>
                                <AppText variant="caption" color="textSecondary" style={{ textTransform: 'capitalize' }}>
                                    Every {bill.frequency}
                                </AppText>
                            </View>
                            <AmountText value={bill.amount} weight="bold" />
                        </View>
                    </AppCard>
                ))
            ) : (
                <EmptyState
                    title="No recurring bills tracked"
                    description="Your dashboard warnings will alert you of upcoming monthly rent, utility bills, or subscriptions."
                />
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: { marginBottom: 20 },
    loading: { paddingVertical: 40, justifyContent: 'center', alignItems: 'center' },
    card: { marginBottom: 12, padding: 14 },
    row: { flexDirection: 'row', alignItems: 'center' },
    iconContainer: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F0F9FF' }
});