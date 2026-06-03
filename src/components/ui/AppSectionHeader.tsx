import React from 'react';
import { View, StyleSheet, ViewStyle, TouchableOpacity } from 'react-native';
import { useAppTheme } from '../../theme';
import { AppText } from './AppText';

interface AppSectionHeaderProps {
    title: string;
    actionTitle?: string;
    onActionPress?: () => void;
    style?: ViewStyle | ViewStyle[];
}

export const AppSectionHeader = ({
    title,
    actionTitle,
    onActionPress,
    style,
}: AppSectionHeaderProps) => {
    const { spacing } = useAppTheme();

    return (
        <View style={[styles.container, { marginBottom: spacing.sm, marginTop: spacing.md }, style]}>
            <AppText variant="sectionTitle" weight="bold">
                {title}
            </AppText>
            {actionTitle && onActionPress && (
                <TouchableOpacity onPress={onActionPress} activeOpacity={0.7} style={styles.action}>
                    <AppText variant="cardTitle" weight="semibold" color="primary">
                        {actionTitle}
                    </AppText>
                </TouchableOpacity>
            )}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        width: '100%',
    },
    action: {
        paddingVertical: 4,
        paddingHorizontal: 8,
    },
});
