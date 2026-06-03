import React from 'react';
import { View, StyleSheet, ScrollView, RefreshControl, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useAppTheme } from '../../theme';

interface AppScreenProps {
    children: React.ReactNode;
    scrollable?: boolean;
    refreshing?: boolean;
    onRefresh?: () => Promise<void>;
    containerStyle?: any;
    contentContainerStyle?: any;
    avoidKeyboard?: boolean;
    withSafeArea?: boolean;
}

export const AppScreen = ({
    children,
    scrollable = false,
    refreshing = false,
    onRefresh,
    containerStyle,
    contentContainerStyle,
    avoidKeyboard = true,
    withSafeArea = true,
}: AppScreenProps) => {
    const { colors, isDarkMode } = useAppTheme();
    const insets = useSafeAreaInsets();

    const Wrapper = withSafeArea ? SafeAreaView : View;
    const scrollContainerStyle = [
        styles.scrollContent,
        contentContainerStyle,
    ];

    const screenContent = scrollable ? (
        <ScrollView
            style={[styles.scroll, { backgroundColor: colors.background }]}
            contentContainerStyle={scrollContainerStyle}
            showsVerticalScrollIndicator={false}
            refreshControl={
                onRefresh ? (
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={colors.primary}
                        colors={[colors.primary]}
                    />
                ) : undefined
            }
        >
            {children}
        </ScrollView>
    ) : (
        <View style={[styles.flex, contentContainerStyle, { backgroundColor: colors.background }]}>
            {children}
        </View>
    );

    const mainContainer = (
        <Wrapper
            style={[
                styles.container,
                { backgroundColor: colors.background },
                !withSafeArea && { paddingTop: insets.top },
                containerStyle,
            ]}
        >
            <StatusBar style={isDarkMode ? 'light' : 'dark'} />
            {screenContent}
        </Wrapper>
    );

    if (avoidKeyboard) {
        return (
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                style={styles.flex}
            >
                {mainContainer}
            </KeyboardAvoidingView>
        );
    }

    return mainContainer;
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    flex: {
        flex: 1,
    },
    scroll: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
    },
});
