import React from 'react';
import { View, StyleSheet, TouchableOpacity, ViewStyle } from 'react-native';
import { useAppTheme } from '../../theme';
import { AppText } from './AppText';

interface ListRowProps {
    title: string;
    subtitle?: string | React.ReactNode;
    leftIcon?: React.ReactNode;
    rightElement?: React.ReactNode;
    onPress?: () => void;
    style?: ViewStyle | ViewStyle[];
}

export const ListRow = ({
    title,
    subtitle,
    leftIcon,
    rightElement,
    onPress,
    style,
}: ListRowProps) => {
    const { colors, spacing, radius } = useAppTheme();

    const Content = () => (
        <View style={styles.row}>
            {leftIcon && (
                <View style={[styles.leftIconContainer, { marginRight: spacing.md }]}>
                    {leftIcon}
                </View>
            )}
            <View style={styles.middle}>
                <AppText variant="cardTitle" weight="semibold" numberOfLines={1}>
                    {title}
                </AppText>
                {subtitle && (
                    typeof subtitle === 'string' ? (
                        <AppText variant="caption" color="textSecondary" style={{ marginTop: 2 }}>
                            {subtitle}
                        </AppText>
                    ) : (
                        <View style={{ marginTop: 2 }}>{subtitle}</View>
                    )
                )}
            </View>
            {rightElement && (
                <View style={[styles.right, { marginLeft: spacing.sm }]}>
                    {rightElement}
                </View>
            )}
        </View>
    );

    if (onPress) {
        return (
            <TouchableOpacity
                onPress={onPress}
                activeOpacity={0.7}
                style={[styles.container, { paddingVertical: spacing.md, borderBottomColor: colors.border }, style]}
            >
                <Content />
            </TouchableOpacity>
        );
    }

    return (
        <View style={[styles.container, { paddingVertical: spacing.md, borderBottomColor: colors.border }, style]}>
            <Content />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        width: '100%',
        borderBottomWidth: StyleSheet.hairlineWidth,
    },
    row: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
    },
    leftIconContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    middle: {
        flex: 1,
        justifyContent: 'center',
    },
    right: {
        alignItems: 'flex-end',
        justifyContent: 'center',
    },
});
