import React from 'react';
import { View, StyleSheet, TextStyle } from 'react-native';
import { AppText } from './AppText';

interface AmountTextProps {
    value: number;
    type?: 'income' | 'expense' | 'neutral' | 'positive' | 'negative';
    variant?: 'display' | 'screenTitle' | 'sectionTitle' | 'cardTitle' | 'body' | 'caption';
    weight?: 'regular' | 'medium' | 'semibold' | 'bold';
    currencyPrefix?: string;
    showSign?: boolean;
    style?: TextStyle | TextStyle[];
}

export const AmountText = ({
    value,
    type = 'neutral',
    variant = 'body',
    weight = 'bold',
    currencyPrefix = '$',
    showSign = true,
    style,
}: AmountTextProps) => {
    const isPositiveValue = value > 0;
    const isNegativeValue = value < 0;

    const resolvedType = () => {
        if (type === 'income' || type === 'positive') return 'success';
        if (type === 'expense' || type === 'negative') return 'danger';
        return 'textPrimary';
    };

    const formattedValue = Math.abs(value).toLocaleString(undefined, {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    });

    let sign = '';
    if (showSign) {
        if (type === 'income' || type === 'positive' || (type === 'neutral' && isPositiveValue)) {
            sign = '+';
        } else if (type === 'expense' || type === 'negative' || (type === 'neutral' && isNegativeValue)) {
            sign = '-';
        }
    }

    return (
        <AppText
            variant={variant}
            weight={weight}
            color={resolvedType()}
            style={style}
        >
            {sign}{currencyPrefix}{formattedValue}
        </AppText>
    );
};
