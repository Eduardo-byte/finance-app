import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { supabase } from '../services/supabase';
import { useAuthStore } from '../store/useAuthStore';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import AppLogger from '../utils/logger';

export const SettingsScreen = () => {
    const { user, signOut } = useAuthStore();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleUpdatePassword = async () => {
        if (!newPassword || newPassword !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }

        setIsLoading(true);
        AppLogger.auth('Attempting password update');
        const { error } = await supabase.auth.updateUser({ password: newPassword });

        if (error) {
            AppLogger.error('Password update failed:', error.message);
            Alert.alert('Error', error.message);
        } else {
            AppLogger.auth('Password updated successfully');
            Alert.alert('Success', 'Password has been updated');
            setNewPassword('');
            setConfirmPassword('');
        }
        setIsLoading(false);
    };

    const handleLogout = async () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to log out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await signOut();
                        } catch (error: any) {
                            AppLogger.error('Logout failed:', error.message);
                        }
                    },
                },
            ]
        );
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Account Info</Text>
                <Text style={styles.emailText}>Logged in as: {user?.email}</Text>
            </View>

            <View style={styles.section}>
                <Text style={styles.sectionTitle}>Security</Text>
                <Input
                    label="New Password"
                    placeholder="••••••••"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    secureTextEntry
                />
                <Input
                    label="Confirm New Password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry
                />
                <Button
                    title="Update Password"
                    onPress={handleUpdatePassword}
                    isLoading={isLoading}
                    variant="outline"
                />
            </View>

            <View style={styles.footer}>
                <Button
                    title="Logout"
                    onPress={handleLogout}
                    variant="secondary"
                />
                <Text style={styles.versionText}>Version 1.0.0</Text>
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    section: {
        backgroundColor: '#fff',
        padding: 24,
        marginBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f1f5f9',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1e293b',
        marginBottom: 16,
    },
    emailText: {
        fontSize: 16,
        color: '#64748b',
    },
    footer: {
        padding: 24,
        marginTop: 20,
    },
    versionText: {
        textAlign: 'center',
        color: '#94a3b8',
        fontSize: 12,
        marginTop: 16,
    },
});
