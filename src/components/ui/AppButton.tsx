import React from 'react';
import { TouchableOpacity, ActivityIndicator, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { useAppTheme } from '../../theme';
import { AppText } from './AppText';

interface AppButtonProps {
    title: string;
    onPress: () => void;
    isLoading?: boolean;
    disabled?: boolean;
    variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
    style?: ViewStyle | ViewStyle[];
}

export const AppButton = ({
    title,
    onPress,
    isLoading = false,
    disabled = false,
    variant = 'primary',
    style,
}: AppButtonProps) => {
    const { colors, spacing, radius } = useAppTheme();

    const getButtonStyle = (): ViewStyle => {
        let baseStyle: ViewStyle = {
            paddingVertical: spacing.sm + 4,
            paddingHorizontal: spacing.md,
            borderRadius: radius.md,
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 48,
            flexDirection: 'row',
        };

        if (variant === 'primary') {
            baseStyle.backgroundColor = colors.primary;
            baseStyle.borderColor = 'transparent';
        } else if (variant === 'secondary') {
            baseStyle.backgroundColor = colors.surfaceMuted;
            baseStyle.borderColor = 'transparent';
        } else if (variant === 'danger') {
            baseStyle.backgroundColor = colors.danger;
            baseStyle.borderColor = 'transparent';
        } else if (variant === 'outline') {
            baseStyle.backgroundColor = 'transparent';
            baseStyle.borderWidth = 1;
            baseStyle.borderColor = colors.primary;
        } else if (variant === 'ghost') {
            baseStyle.backgroundColor = 'transparent';
            baseStyle.borderColor = 'transparent';
        }

        if (disabled || isLoading) {
            baseStyle.opacity = 0.6;
        }

        return baseStyle;
    };

    const getTextColorRole = (): 'white' | 'textPrimary' | 'textSecondary' | 'danger' | 'primary' => {
        if (variant === 'primary' || variant === 'danger') return 'white';
        if (variant === 'secondary') return 'textPrimary';
        if (variant === 'outline') return 'primary';
        if (variant === 'ghost') return 'primary';
        return 'textPrimary';
    };

    return (
        <TouchableOpacity
            style={[getButtonStyle(), style]}
            onPress={onPress}
            disabled={disabled || isLoading}
            activeOpacity={0.7}
        >
            {isLoading ? (
                <ActivityIndicator
                    color={variant === 'primary' || variant === 'danger' ? '#FFFFFF' : colors.primary}
                    size="small"
                />
            ) : (
                <AppText
                    variant="cardTitle"
                    weight="semibold"
                    color={getTextColorRole()}
                >
                    {title}
                </AppText>
            )}
        </TouchableOpacity>
    );
};
