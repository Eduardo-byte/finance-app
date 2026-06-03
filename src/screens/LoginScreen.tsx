import React, { useState } from 'react';
import { View, Text, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { supabase } from '../services/supabase';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../types/navigation';
import AppLogger from '../utils/logger';
import { useThemeStore } from '../store/useThemeStore';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export const LoginScreen = ({ navigation }: Props) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { isDarkMode } = useThemeStore();
    const themeBg = isDarkMode ? '#090d16' : '#ffffff';
    const themeTextColor = isDarkMode ? '#ffffff' : '#1e293b';
    const themeMutedText = isDarkMode ? '#94a3b8' : '#64748b';

    const handleLogin = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setIsLoading(true);
        AppLogger.auth(`Attempting login for: ${email}`);
        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            AppLogger.error(`Login failed: ${error.message}`);
            Alert.alert('Error', error.message);
        } else {
            AppLogger.auth('Login successful');
        }
        setIsLoading(false);
    };

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={[styles.container, { backgroundColor: themeBg }]}
        >
            <View style={[styles.inner, { backgroundColor: themeBg }]}>
                <Text style={[styles.title, { color: themeTextColor }]}>Welcome Back</Text>
                <Text style={[styles.subtitle, { color: themeMutedText }]}>Sign in to manage your finances</Text>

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

                <Button title="Sign In" onPress={handleLogin} isLoading={isLoading} />

                <Button
                    title="Don't have an account? Sign Up"
                    onPress={() => navigation.navigate('Signup')}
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
