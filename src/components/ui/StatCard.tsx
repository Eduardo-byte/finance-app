import React from 'react';
import { StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { useAppTheme } from '../../theme';
import { AppCard } from './AppCard';
import { AppText } from './AppText';
import { AmountText } from './AmountText';

interface StatCardProps {
    label: string;
    value: number;
    type?: 'income' | 'expense' | 'neutral';
    style?: StyleProp<ViewStyle>;
}

export const StatCard = ({ label, value, type = 'neutral', style }: StatCardProps) => {
    const { spacing } = useAppTheme();

    return (
        <AppCard variant="elevated" style={[styles.card, style]}>
            <AppText
                variant="label"
                weight="bold"
                color="textSecondary"
                style={{ textTransform: 'uppercase', marginBottom: spacing.xs }}
            >
                {label}
            </AppText>
            <AmountText
                value={value}
                type={type}
                variant="sectionTitle"
                weight="bold"
            />
        </AppCard>
    );
};

const styles = StyleSheet.create({
    card: {
        flex: 1,
        marginHorizontal: 4,
    },
});
