import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useThemeStore } from '../../store/useThemeStore';

interface StatCardProps {
    label: string;
    value: number;
    type?: 'income' | 'expense' | 'neutral';
}

export const StatCard = ({ label, value, type = 'neutral' }: StatCardProps) => {
    const { isDarkMode } = useThemeStore();
    const cardBg = isDarkMode ? '#111827' : '#ffffff';
    const cardBorder = isDarkMode ? '#1e293b' : '#e2e8f0';
    const labelColor = isDarkMode ? '#94a3b8' : '#64748b';
    const valueColor = type === 'income' ? '#10b981' : type === 'expense' ? '#ef4444' : (isDarkMode ? '#ffffff' : '#0f172a');

    return (
        <View style={[styles.card, { backgroundColor: cardBg, borderColor: cardBorder }]}>
            <Text style={[styles.label, { color: labelColor }]}>{label}</Text>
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
