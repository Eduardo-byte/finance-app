import React, { useState } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { supabase } from '../services/supabase';
import { Input } from '../components/ui/Input';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../types/navigation';
import AppLogger from '../utils/logger';
import { useAppTheme } from '../theme';
import { Sun, Moon } from 'lucide-react-native';

// UI Components
import { AppScreen } from '../components/ui/AppScreen';
import { AppText } from '../components/ui/AppText';
import { AppButton } from '../components/ui/AppButton';
import { AppIconButton } from '../components/ui/AppIconButton';

type Props = NativeStackScreenProps<AuthStackParamList, 'Signup'>;

export const SignupScreen = ({ navigation }: Props) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const { colors, spacing, isDarkMode } = useAppTheme();
    const { toggleTheme: globalToggleTheme } = require('../store/useThemeStore').useThemeStore();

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
        <AppScreen withSafeArea={true} avoidKeyboard={true} scrollable={true} contentContainerStyle={styles.scrollContent}>
            <View style={[styles.inner, { padding: spacing.lg }]}>
                {/* Top header row */}
                <View style={[styles.headerRow, { marginBottom: spacing.xl }]}>
                    <View style={{ flex: 1 }}>
                        <AppText variant="screenTitle" weight="bold" style={{ marginBottom: spacing.xs }}>
                            Create Account
                        </AppText>
                        <AppText variant="body" color="textSecondary">
                            Start organizing your personal + joint finances.
                        </AppText>
                    </View>
                    <AppIconButton
                        icon={isDarkMode ? <Sun color={colors.primary} size={20} /> : <Moon color={colors.primary} size={20} />}
                        onPress={globalToggleTheme}
                    />
                </View>

                {/* Form fields */}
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

                <AppButton
                    title="Sign Up"
                    onPress={handleSignup}
                    isLoading={isLoading}
                    style={{ marginTop: spacing.lg }}
                />

                <AppButton
                    title="Already have an account? Sign In"
                    onPress={() => navigation.navigate('Login')}
                    variant="outline"
                    style={{ marginTop: spacing.md }}
                />
            </View>
        </AppScreen>
    );
};

const styles = StyleSheet.create({
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
    },
    inner: {
        flex: 1,
        justifyContent: 'center',
    },
    headerRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
});
