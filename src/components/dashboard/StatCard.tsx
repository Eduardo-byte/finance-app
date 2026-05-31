import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface StatCardProps {
    label: string;
    value: number;
    type?: 'income' | 'expense' | 'neutral';
}

export const StatCard = ({ label, value, type = 'neutral' }: StatCardProps) => {
    const valueColor = type === 'income' ? '#10b981' : type === 'expense' ? '#ef4444' : '#1e293b';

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
        backgroundColor: '#fff',
        padding: 16,
        borderRadius: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 15,
        elevation: 2,
        flex: 1,
        marginHorizontal: 4,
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
