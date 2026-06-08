import React, { useState } from 'react';
import { StyleSheet, TouchableOpacity, View } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { useAppTheme } from '../../theme';
import { AppAiChatModal } from './AppAiChatModal';

export const AiHeaderButton = () => {
    const { colors, spacing, radius } = useAppTheme();
    const [isChatVisible, setIsChatVisible] = useState(false);

    return (
        <>
            <TouchableOpacity
                activeOpacity={0.7}
                onPress={() => setIsChatVisible(true)}
                style={[
                    styles.headerButton,
                    {
                        backgroundColor: colors.primary + '15', // Soft brand glow background
                        borderRadius: radius.full,
                        borderColor: colors.primary + '30',
                    }
                ]}
            >
                <Sparkles size={18} color={colors.primary} />
            </TouchableOpacity>

            <AppAiChatModal
                visible={isChatVisible}
                onClose={() => setIsChatVisible(false)}
            />
        </>
    );
};

const styles = StyleSheet.create({
    headerButton: {
        width: 38,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
    }
});
