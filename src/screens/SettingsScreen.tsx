import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { supabase } from '../services/supabase';
import { useAuthStore } from '../store/useAuthStore';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import AppLogger from '../utils/logger';
import { useThemeStore } from '../store/useThemeStore';

export const SettingsScreen = () => {
    const { user, signOut } = useAuthStore();
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Partner Link states
    const [partnerEmail, setPartnerEmail] = useState('');
    const [linkedPartner, setLinkedPartner] = useState<string | null>(null);
    const [incomingInvites, setIncomingInvites] = useState<any[]>([]);
    const [sentInvites, setSentInvites] = useState<any[]>([]);
    const [isSharing, setIsSharing] = useState(false);

    const { isDarkMode } = useThemeStore();
    const themeBg = isDarkMode ? '#090d16' : '#f8fafc';
    const themeCardBg = isDarkMode ? '#111827' : '#ffffff';
    const themeBorder = isDarkMode ? '#1e293b' : '#e2e8f0';
    const themeTextColor = isDarkMode ? '#ffffff' : '#0f172a';
    const themeMutedText = isDarkMode ? '#94a3b8' : '#64748b';

    useEffect(() => {
        fetchLinkedPartner();
    }, []);

    const fetchLinkedPartner = async () => {
        try {
            const { data: { user: currentUser } } = await supabase.auth.getUser();
            if (currentUser) {
                // 1. Fetch active partner (sent)
                const { data: sentActive } = await supabase
                    .from('profile_shares')
                    .select('*')
                    .eq('sharer_id', currentUser.id)
                    .eq('status', 'accepted');

                if (sentActive && sentActive.length > 0) {
                    setLinkedPartner(sentActive[0].shared_with_email);
                } else {
                    // Fetch active partner (received)
                    const { data: receivedActive } = await supabase
                        .from('profile_shares')
                        .select('*')
                        .eq('shared_with_user_id', currentUser.id)
                        .eq('status', 'accepted');

                    if (receivedActive && receivedActive.length > 0) {
                        const { data: partnerProfile } = await supabase
                            .from('profiles')
                            .select('email')
                            .eq('id', receivedActive[0].sharer_id)
                            .single();
                        if (partnerProfile) {
                            setLinkedPartner(partnerProfile.email);
                        }
                    } else {
                        setLinkedPartner(null);
                    }
                }

                // 2. Fetch pending sent invites
                const { data: sentPending } = await supabase
                    .from('profile_shares')
                    .select('*')
                    .eq('sharer_id', currentUser.id)
                    .eq('status', 'pending');
                setSentInvites(sentPending || []);

                // 3. Fetch pending received invites
                const { data: receivedPending } = await supabase
                    .from('profile_shares')
                    .select('*')
                    .eq('shared_with_email', currentUser.email)
                    .eq('status', 'pending');

                if (receivedPending && receivedPending.length > 0) {
                    const sharerIds = receivedPending.map(r => r.sharer_id);
                    const { data: profiles } = await supabase
                        .from('profiles')
                        .select('id, email')
                        .in('id', sharerIds);

                    const mappedReceived = receivedPending.map(r => ({
                        ...r,
                        sharer_email: profiles?.find(p => p.id === r.sharer_id)?.email || 'Unknown'
                    }));
                    setIncomingInvites(mappedReceived);
                } else {
                    setIncomingInvites([]);
                }
            }
        } catch (err) {
            console.error('Error fetching partner data:', err);
        }
    };

    const handleAcceptInvite = async (inviteId: string) => {
        setIsLoading(true);
        try {
            const { error } = await supabase
                .from('profile_shares')
                .update({ status: 'accepted' })
                .eq('id', inviteId);

            if (error) throw error;
            Alert.alert('Success', 'Invitation accepted! Your accounts are now bidirectionally linked.');
            fetchLinkedPartner();
        } catch (err: any) {
            Alert.alert('Error', err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleDeclineInvite = async (inviteId: string) => {
        setIsLoading(true);
        try {
            const { error } = await supabase
                .from('profile_shares')
                .delete()
                .eq('id', inviteId);

            if (error) throw error;
            Alert.alert('Success', 'Invitation declined.');
            fetchLinkedPartner();
        } catch (err: any) {
            Alert.alert('Error', err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleLinkPartner = async () => {
        if (!partnerEmail.trim()) {
            Alert.alert('Error', 'Please enter an email address');
            return;
        }

        setIsSharing(true);
        try {
            const { data: { user: currentUser } } = await supabase.auth.getUser();
            if (currentUser) {
                // Send pending share invitation (requires partner confirmation)
                const { error } = await supabase
                    .from('profile_shares')
                    .insert({
                        sharer_id: currentUser.id,
                        shared_with_email: partnerEmail.trim().toLowerCase(),
                        status: 'pending'
                    });

                if (error) throw error;

                Alert.alert('Invitation Sent', `A partnership invitation was sent to ${partnerEmail}. They can confirm and accept it in their own Settings screen!`);
                setPartnerEmail('');
                fetchLinkedPartner();
            }
        } catch (err: any) {
            Alert.alert('Error', err.message);
        } finally {
            setIsSharing(false);
        }
    };

    const handleUnlinkPartner = async () => {
        Alert.alert(
            'Unlink Partner',
            'Are you sure you want to unlink your accounts? You will no longer see each other\'s transactions, accounts, custom categories, or analytics.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Unlink',
                    style: 'destructive',
                    onPress: async () => {
                        setIsLoading(true);
                        try {
                            const { data: { user: currentUser } } = await supabase.auth.getUser();
                            if (currentUser) {
                                // Delete active share record (where currentUser is sharer OR partner)
                                const { error } = await supabase
                                    .from('profile_shares')
                                    .delete()
                                    .or(`sharer_id.eq.${currentUser.id},shared_with_user_id.eq.${currentUser.id}`);

                                if (error) throw error;
                                Alert.alert('Success', 'Accounts have been successfully unlinked.');
                                setLinkedPartner(null);
                                fetchLinkedPartner();
                            }
                        } catch (err: any) {
                            Alert.alert('Error', err.message);
                        } finally {
                            setIsLoading(false);
                        }
                    }
                }
            ]
        );
    };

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
        <ScrollView style={[styles.container, { backgroundColor: themeBg }]}>
            <View style={[styles.section, { backgroundColor: themeCardBg, borderBottomColor: themeBorder }]}>
                <Text style={[styles.sectionTitle, { color: themeTextColor }]}>Account Info</Text>
                <Text style={[styles.emailText, { color: themeMutedText }]}>Logged in as: {user?.email}</Text>
            </View>

            <View style={[styles.section, { backgroundColor: themeCardBg, borderBottomColor: themeBorder }]}>
                <Text style={[styles.sectionTitle, { color: themeTextColor }]}>Partner Workspace Share (👥 Full App)</Text>
                {linkedPartner ? (
                    <View>
                        <View style={[styles.partnerContainer, { backgroundColor: isDarkMode ? '#052e16' : '#f0fdf4', borderColor: isDarkMode ? '#10b981' : '#bbf7d0' }]}>
                            <Text style={[styles.partnerStatusText, { color: isDarkMode ? '#10b981' : '#166534' }]}>🟢 Linked Partner Account:</Text>
                            <Text style={[styles.partnerEmailText, { color: isDarkMode ? '#ffffff' : '#15803d' }]}>{linkedPartner}</Text>
                            <Text style={[styles.partnerDescription, { color: isDarkMode ? '#94a3b8' : '#475569' }]}>
                                Your entire app workspace is linked! Both of you can view joint bank accounts, transactions, share categories, natures of expenses, and spending analytics seamlessly.
                            </Text>
                        </View>
                        <Button
                            title="Unlink Partner Account"
                            onPress={handleUnlinkPartner}
                            variant="outline"
                            style={{ marginTop: 12 }}
                        />
                    </View>
                ) : (
                    <View>
                        <Text style={[styles.partnerDescription, { color: themeMutedText }]}>
                            Link your entire app workspace (accounts, transactions, categories, expense natures, and analytics) with your partner's email address.
                        </Text>
                        <Input
                            placeholder="partner@example.com"
                            value={partnerEmail}
                            onChangeText={setPartnerEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />
                        <Button
                            title="Send Link Invitation"
                            onPress={handleLinkPartner}
                            isLoading={isSharing}
                        />

                        {incomingInvites.length > 0 && (
                            <View style={{ marginTop: 20 }}>
                                <Text style={[styles.subTitle, { color: themeTextColor }]}>📩 Incoming Link Invitations</Text>
                                {incomingInvites.map((invite) => (
                                    <View key={invite.id} style={[styles.inviteItem, { backgroundColor: isDarkMode ? '#1e293b' : '#eff6ff', borderColor: isDarkMode ? '#10b981' : '#bfdbfe' }]}>
                                        <Text style={[styles.inviteText, { color: isDarkMode ? '#ffffff' : '#1e3a8a' }]}>
                                            <Text style={{ fontWeight: 'bold' }}>{invite.sharer_email}</Text> wants to link app accounts with you.
                                        </Text>
                                        <View style={styles.inviteButtons}>
                                            <Button
                                                title="Accept"
                                                onPress={() => handleAcceptInvite(invite.id)}
                                                style={{ flex: 1, height: 36 }}
                                            />
                                            <Button
                                                title="Decline"
                                                variant="outline"
                                                onPress={() => handleDeclineInvite(invite.id)}
                                                style={{ flex: 1, height: 36 }}
                                            />
                                        </View>
                                    </View>
                                ))}
                            </View>
                        )}

                        {sentInvites.length > 0 && (
                            <View style={{ marginTop: 20 }}>
                                <Text style={[styles.subTitle, { color: themeTextColor }]}>✉️ Sent Invitations (Pending Partner)</Text>
                                {sentInvites.map((invite) => (
                                    <View key={invite.id} style={[styles.sentInviteItem, { backgroundColor: themeCardBg, borderColor: themeBorder }]}>
                                        <Text style={[styles.sentInviteText, { color: themeMutedText }]}>
                                            Waiting for: <Text style={{ fontWeight: 'bold' }}>{invite.shared_with_email}</Text>
                                        </Text>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>
                )}
            </View>

            <View style={[styles.section, { backgroundColor: themeCardBg, borderBottomColor: themeBorder }]}>
                <Text style={[styles.sectionTitle, { color: themeTextColor }]}>Security</Text>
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
                    variant="danger"
                />
                <Text style={[styles.versionText, { color: themeMutedText }]}>Version 1.0.0</Text>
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
        backgroundColor: '#ffffff',
        padding: 24,
        marginBottom: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#e2e8f0',
    },
    sectionTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#0f172a',
        marginBottom: 16,
    },
    emailText: {
        fontSize: 16,
        color: '#64748b',
    },
    partnerContainer: {
        backgroundColor: '#f0fdf4',
        padding: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#bbf7d0',
    },
    partnerStatusText: {
        fontSize: 14,
        fontWeight: 'bold',
        color: '#166534',
        marginBottom: 4,
    },
    partnerEmailText: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#15803d',
        marginBottom: 12,
    },
    partnerDescription: {
        fontSize: 14,
        color: '#475569',
        lineHeight: 20,
        marginBottom: 12,
    },
    subTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#0f172a',
        marginBottom: 10,
    },
    inviteItem: {
        backgroundColor: '#eff6ff',
        padding: 16,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#bfdbfe',
        marginBottom: 12,
    },
    inviteText: {
        fontSize: 14,
        color: '#1e3a8a',
        marginBottom: 8,
        lineHeight: 20,
    },
    inviteButtons: {
        flexDirection: 'row',
        gap: 8,
    },
    sentInviteItem: {
        backgroundColor: '#f8fafc',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        marginBottom: 8,
    },
    sentInviteText: {
        fontSize: 14,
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
