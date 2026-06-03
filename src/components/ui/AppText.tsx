import React from 'react';
import { Text, TextStyle, StyleSheet } from 'react-native';
import { useAppTheme } from '../../theme';

interface AppTextProps {
    children: React.ReactNode;
    variant?: 'display' | 'screenTitle' | 'sectionTitle' | 'cardTitle' | 'body' | 'caption' | 'label';
    weight?: 'regular' | 'medium' | 'semibold' | 'bold';
    color?: 'primary' | 'primaryDark' | 'textPrimary' | 'textSecondary' | 'success' | 'warning' | 'danger' | 'accent' | 'white';
    style?: TextStyle | TextStyle[];
    numberOfLines?: number;
    align?: 'left' | 'center' | 'right';
}

export const AppText = ({
    children,
    variant = 'body',
    weight = 'regular',
    color = 'textPrimary',
    style,
    numberOfLines,
    align = 'left',
}: AppTextProps) => {
    const { colors, typography } = useAppTheme();

    const getTextColor = () => {
        if (color === 'white') return '#FFFFFF';
        return colors[color];
    };

    const textStyle: TextStyle = {
        fontSize: typography.sizes[variant],
        fontWeight: typography.weights[weight],
        color: getTextColor(),
        textAlign: align,
    };

    return (
        <Text style={[textStyle, style]} numberOfLines={numberOfLines}>
            {children}
        </Text>
    );
};
