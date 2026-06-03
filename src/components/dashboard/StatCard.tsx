import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface StatCardProps {
    label: string;
    value: number;
    type?: 'income' | 'expense' | 'neutral';
}

export const StatCard = ({ label, value, type = 'neutral' }: StatCardProps) => {
    const valueColor = type === 'income' ? '#10b981' : type === 'expense' ? '#ef4444' : '#0f172a';

    return (
        <View style={styles.card}>
            <Text style={styles.label}>{label}</Text>
            <Text style={[styles.value, { color: valueColor }]}>
                ${value.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#ffffff',
        padding: 16,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        flex: 1,
        marginHorizontal: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 1,
    },
    label: {
        fontSize: 12,
        color: '#64748b',
        marginBottom: 4,
        textTransform: 'uppercase',
        fontWeight: '600',
    },
    value: {
        fontSize: 18,
        fontWeight: 'bold',
    },
});
