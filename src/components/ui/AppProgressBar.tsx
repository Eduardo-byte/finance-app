import React from 'react';
import { View, StyleSheet, ViewStyle } from 'react-native';
import { useAppTheme } from '../../theme';

interface AppProgressBarProps {
    progress: number; // 0 to 1
    color?: string;
    autoColor?: boolean; // If true, changes from success (green) -> warning (amber) -> danger (red) based on progress
    height?: number;
    style?: ViewStyle | ViewStyle[];
}

export const AppProgressBar = ({
    progress,
    color,
    autoColor = false,
    height = 8,
    style,
}: AppProgressBarProps) => {
    const { colors, radius, isDarkMode } = useAppTheme();
    const clampedProgress = Math.max(0, Math.min(1, progress));

    const getProgressColor = () => {
        if (color) return color;
        if (autoColor) {
            if (clampedProgress >= 0.9) return colors.danger;
            if (clampedProgress >= 0.7) return colors.warning;
            return colors.success;
        }
        return colors.primary;
    };

    const trackColor = isDarkMode ? '#1E293B' : '#E2E8F0';

    return (
        <View style={[styles.track, { height, backgroundColor: trackColor, borderRadius: radius.full }, style]}>
            <View
                style={[
                    styles.fill,
                    {
                        height: '100%',
                        width: `${clampedProgress * 100}%`,
                        backgroundColor: getProgressColor(),
                        borderRadius: radius.full,
                    },
                ]}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    track: {
        width: '100%',
        overflow: 'hidden',
    },
    fill: {
        height: '100%',
    },
});
