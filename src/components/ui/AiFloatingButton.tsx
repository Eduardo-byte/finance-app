import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View, Platform } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { useAppTheme } from '../../theme';
import { AppAiChatModal } from './AppAiChatModal';

export const AiFloatingButton = () => {
    const { colors, spacing, radius, shadows } = useAppTheme();
    const [isChatVisible, setIsChatVisible] = useState(false);

    return (
        <>
            <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => setIsChatVisible(true)}
                style={[
                    styles.floatingButton,
                    {
                        backgroundColor: colors.primary,
                        borderRadius: radius.full,
                        shadowColor: colors.primary,
                    },
                    shadows.lg
                ]}
            >
                <View style={styles.gradientGlow}>
                    <Sparkles size={22} color="#FFFFFF" />
                </View>
            </TouchableOpacity>

            <AppAiChatModal
                visible={isChatVisible}
                onClose={() => setIsChatVisible(false)}
            />
        </>
    );
};

const styles = StyleSheet.create({
    floatingButton: {
        position: 'absolute',
        bottom: 24,
        left: 24, // Sits on the bottom-left to avoid clashing with bottom-right Add FABs!
        width: 52,
        height: 52,
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 6,
        zIndex: 99,
    },
    gradientGlow: {
        width: '100%',
        height: '100%',
        alignItems: 'center',
        justifyContent: 'center',
    }
});
