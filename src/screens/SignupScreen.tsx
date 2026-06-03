import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { supabase } from '../services/supabase';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../types/navigation';
import AppLogger from '../utils/logger';
import { useThemeStore } from '../store/useThemeStore';

type Props = NativeStackScreenProps<AuthStackParamList, 'Signup'>;

export const SignupScreen = ({ navigation }: Props) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { isDarkMode } = useThemeStore();
    const themeBg = isDarkMode ? '#090d16' : '#ffffff';
    const themeTextColor = isDarkMode ? '#ffffff' : '#1e293b';
    const themeMutedText = isDarkMode ? '#94a3b8' : '#64748b';

    const handleSignup = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setIsLoading(true);
        AppLogger.auth(`Attempting signup for: ${email}`);
        const { error } = await supabase.auth.signUp({
            email,
            password,
        });

        if (error) {
            AppLogger.error(`Signup failed: ${error.message}`);
            Alert.alert('Error', error.message);
        } else {
            AppLogger.auth('Signup initiated successfully');
            Alert.alert('Success', 'Check your email for confirmation');
        }
        setIsLoading(false);
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.container, { backgroundColor: themeBg }]}
        >
            <View style={[styles.inner, { backgroundColor: themeBg }]}>
                <Text style={[styles.title, { color: themeTextColor }]}>Create Account</Text>
                <Text style={[styles.subtitle, { color: themeMutedText }]}>Start organizing your personal finances</Text>

                <Input
                    label="Email"
                    placeholder="email@example.com"
                    value={email}
                    onChangeText={setEmail}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />

                <Input
                    label="Password"
                    placeholder="••••••••"
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry
                />

                <Button title="Sign Up" onPress={handleSignup} isLoading={isLoading} />

                <Button
                    title="Already have an account? Sign In"
                    onPress={() => navigation.navigate('Login')}
                    variant="outline"
                />
            </View>
        </KeyboardAvoidingView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    inner: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 16,
        color: '#64748b',
        marginBottom: 32,
    },
});
