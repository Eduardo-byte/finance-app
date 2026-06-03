import React from 'react';
import { View, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { useAppTheme } from '../../theme';

interface AppCardProps {
    children: React.ReactNode;
    variant?: 'default' | 'elevated' | 'muted';
    accentBorder?: 'none' | 'success' | 'warning' | 'danger' | 'primary' | 'accent';
    style?: StyleProp<ViewStyle>;
}

export const AppCard = ({
    children,
    variant = 'default',
    accentBorder = 'none',
    style,
}: AppCardProps) => {
    const { colors, spacing, radius, shadows } = useAppTheme();

    const getCardStyle = (): ViewStyle => {
        let baseStyle: ViewStyle = {
            padding: spacing.md,
            borderRadius: radius.lg,
            borderWidth: 1,
            borderColor: colors.border,
            backgroundColor: colors.surface,
        };

        if (variant === 'elevated') {
            baseStyle = {
                ...baseStyle,
                ...shadows.md,
                backgroundColor: colors.elevated,
                borderColor: colors.border,
            };
        } else if (variant === 'muted') {
            baseStyle = {
                ...baseStyle,
                backgroundColor: colors.surfaceMuted,
                borderColor: 'transparent',
            };
        }

        if (accentBorder !== 'none') {
            const accentColor = colors[accentBorder];
            baseStyle = {
                ...baseStyle,
                borderLeftWidth: 4,
                borderLeftColor: accentColor,
            };
        }

        return baseStyle;
    };

    return (
        <View style={[styles.card, getCardStyle(), style as any]}>
            {children}
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        width: '100%',
        marginVertical: 6,
    },
});
