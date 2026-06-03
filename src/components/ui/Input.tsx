import React, { useState } from 'react';
import { View, TextInput, Text, StyleSheet, TextInputProps, TouchableOpacity } from 'react-native';
import { Eye, EyeOff } from 'lucide-react-native';

interface InputProps extends TextInputProps {
    label?: string;
    error?: string;
    containerStyle?: any;
}

import { useThemeStore } from '../../store/useThemeStore';

export const Input = ({ label, error, style, containerStyle, secureTextEntry, ...props }: InputProps) => {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const isPassword = secureTextEntry;

    const { isDarkMode } = useThemeStore();
    const inputBg = isDarkMode ? '#111827' : '#ffffff';
    const inputBorder = isDarkMode ? '#1e293b' : '#cbd5e1';
    const inputTextColor = isDarkMode ? '#ffffff' : '#0f172a';
    const labelColor = isDarkMode ? '#94a3b8' : '#475569';

    return (
        <View style={[styles.container, containerStyle]}>
            {label && <Text style={[styles.label, { color: labelColor }]}>{label}</Text>}
            <View style={styles.inputWrapper}>
                <TextInput
                    style={[styles.input, style, { backgroundColor: inputBg, borderColor: inputBorder, color: inputTextColor }, error ? styles.inputError : null, isPassword && styles.inputWithIcon]}
                    placeholderTextColor="#94a3b8"
                    secureTextEntry={isPassword && !isPasswordVisible}
                    {...props}
                />
                {isPassword && (
                    <TouchableOpacity
                        style={styles.iconContainer}
                        onPress={() => setIsPasswordVisible(!isPasswordVisible)}
                    >
                        {isPasswordVisible ? (
                            <EyeOff size={20} color="#64748b" />
                        ) : (
                            <Eye size={20} color="#64748b" />
                        )}
                    </TouchableOpacity>
                )}
            </View>
            {error && <Text style={styles.errorText}>{error}</Text>}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        marginVertical: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#475569',
        marginBottom: 4,
    },
    inputWrapper: {
        position: 'relative',
        justifyContent: 'center',
    },
    input: {
        borderWidth: 1,
        borderColor: '#cbd5e1',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: '#0f172a',
        backgroundColor: '#ffffff',
    },
    inputWithIcon: {
        paddingRight: 48,
    },
    iconContainer: {
        position: 'absolute',
        right: 12,
        height: '100%',
        justifyContent: 'center',
        paddingHorizontal: 4,
    },
    inputError: {
        borderColor: '#ef4444',
    },
    errorText: {
        fontSize: 12,
        color: '#ef4444',
        marginTop: 4,
    },
});
