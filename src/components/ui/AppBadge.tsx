import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useAppTheme } from '../../theme';
import { AppText } from './AppText';

interface AppBadgeProps {
    label: string;
    variant?: 'primary' | 'success' | 'warning' | 'danger' | 'accent' | 'neutral';
    style?: ViewStyle | ViewStyle[];
}

export const AppBadge = ({ label, variant = 'neutral', style }: AppBadgeProps) => {
    const { colors, spacing, radius, isDarkMode } = useAppTheme();

    const getBadgeStyle = (): ViewStyle => {
        let baseStyle: ViewStyle = {
            paddingVertical: spacing.xs,
            paddingHorizontal: spacing.sm + 2,
            borderRadius: radius.full,
            alignSelf: 'flex-start',
        };

        if (variant === 'primary') {
            baseStyle.backgroundColor = isDarkMode ? '#052E16' : '#E6FBF4';
        } else if (variant === 'success') {
            baseStyle.backgroundColor = isDarkMode ? '#14532D' : '#DCFCE7';
        } else if (variant === 'warning') {
            baseStyle.backgroundColor = isDarkMode ? '#78350F' : '#FEF3C7';
        } else if (variant === 'danger') {
            baseStyle.backgroundColor = isDarkMode ? '#7F1D1D' : '#FEE2E2';
        } else if (variant === 'accent') {
            baseStyle.backgroundColor = isDarkMode ? '#7C2D12' : '#FFEDD5';
        } else {
            baseStyle.backgroundColor = isDarkMode ? '#1E293B' : '#F1F5F9';
        }

        return baseStyle;
    };

    const getTextColorRole = (): 'primary' | 'success' | 'warning' | 'danger' | 'accent' | 'textSecondary' => {
        if (variant === 'primary') return 'primary';
        if (variant === 'success') return 'success';
        if (variant === 'warning') return 'warning';
        if (variant === 'danger') return 'danger';
        if (variant === 'accent') return 'accent';
        return 'textSecondary';
    };

    return (
        <View style={[getBadgeStyle(), style]}>
            <AppText variant="label" weight="semibold" color={getTextColorRole()}>
                {label}
            </AppText>
        </View>
    );
};
