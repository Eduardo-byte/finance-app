import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Modal, Alert } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../services/supabase';
import { callEdgeFunction } from '../services/api';
import { Plus, Trash2, Share2 } from 'lucide-react-native';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useThemeStore } from '../store/useThemeStore';

export const AccountsScreen = () => {
    const [accounts, setAccounts] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [editingAccount, setEditingAccount] = useState<any | null>(null);
    const [name, setName] = useState('');
    const [type, setType] = useState('bank');
    const [balance, setBalance] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    // Sharing State
    const [isShareModalVisible, setIsShareModalVisible] = useState(false);
    const [selectedAccountForShare, setSelectedAccountForShare] = useState<any>(null);
    const [shareEmail, setShareEmail] = useState('');
    const [isSharing, setIsSharing] = useState(false);

    const { isDarkMode } = useThemeStore();
    const themeBg = isDarkMode ? '#090d16' : '#f8fafc';
    const themeCardBg = isDarkMode ? '#111827' : '#ffffff';
    const themeBorder = isDarkMode ? '#1e293b' : '#e2e8f0';
    const themeTextColor = isDarkMode ? '#ffffff' : '#0f172a';
    const themeMutedText = isDarkMode ? '#94a3b8' : '#64748b';

    const fetchAccounts = useCallback(async () => {
        const { data, error } = await supabase.from('accounts').select('*').order('created_at', { ascending: false });
        if (error) console.error(error);
        else setAccounts(data || []);
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchAccounts();
        }, [fetchAccounts])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchAccounts();
        setRefreshing(false);
    };

    const handleOpenModal = (account?: any) => {
        if (account) {
            setEditingAccount(account);
            setName(account.name);
            setType(account.type);
            setBalance(account.balance.toString());
        } else {
            setEditingAccount(null);
            setName('');
            setType('bank');
            setBalance('');
        }
        setIsModalVisible(true);
    };

    const handleSaveAccount = async () => {
        if (!name || !balance) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setIsLoading(true);
        try {
            if (editingAccount) {
                await callEdgeFunction('manage-accounts', 'PUT', {
                    id: editingAccount.id,
                    name,
                    type,
                    balance: parseFloat(balance),
                });
            } else {
                const { data: { user } } = await supabase.auth.getUser();
                await callEdgeFunction('manage-accounts', 'POST', {
                    name,
                    type,
                    balance: parseFloat(balance),
                    user_id: user?.id,
                });
            }
            setIsModalVisible(false);
            fetchAccounts();
        } catch (error: any) {
            Alert.alert('Error', error.message);
        }
        setIsLoading(false);
    };

    const handleDeleteAccount = async () => {
        if (!editingAccount) return;

        Alert.alert(
            'Delete Account',
            'Are you sure you want to delete this account? This will also delete all associated transactions.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        setIsLoading(true);
                        try {
                            await callEdgeFunction('manage-accounts', 'DELETE', { id: editingAccount.id });
                            setIsModalVisible(false);
                            fetchAccounts();
                        } catch (error: any) {
                            Alert.alert('Error', error.message);
                        }
                        setIsLoading(false);
                    },
                },
            ]
        );
    };

    const handleSharePress = (account: any) => {
        setSelectedAccountForShare(account);
        setShareEmail('');
        setIsShareModalVisible(true);
    };

    const handleShareAccount = async () => {
        if (!shareEmail.trim()) {
            Alert.alert('Error', 'Please enter an email address');
            return;
        }

        setIsSharing(true);
        try {
            const { error } = await supabase
                .from('account_shares')
                .insert({
                    account_id: selectedAccountForShare.id,
                    shared_with_email: shareEmail.trim().toLowerCase(),
                    status: 'accepted'
                });

            if (error) throw error;

            Alert.alert('Success', `Account shared with ${shareEmail}`);
            setIsShareModalVisible(false);
        } catch (error: any) {
            Alert.alert('Error', error.message);
        } finally {
            setIsSharing(false);
        }
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={[styles.accountItem, { backgroundColor: themeCardBg, borderColor: themeBorder }]}>
            <TouchableOpacity style={{ flex: 1, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }} onPress={() => handleOpenModal(item)}>
                <View>
                    <Text style={[styles.accountName, { color: themeTextColor }]}>{item.name}</Text>
                    <Text style={[styles.accountType, { color: themeMutedText }]}>{item.type.toUpperCase()}</Text>
                </View>
                <Text style={[styles.accountBalance, { color: themeTextColor }]}>${item.balance.toFixed(2)}</Text>
            </TouchableOpacity>
            <TouchableOpacity
                style={styles.shareButtonContainer}
                onPress={() => handleSharePress(item)}
            >
                <Share2 size={14} color="#fff" />
                <Text style={styles.shareButtonText}>Share</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={[styles.container, { backgroundColor: themeBg }]}>
            <FlatList
                data={accounts}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                ListEmptyComponent={<Text style={[styles.emptyText, { color: themeMutedText }]}>No accounts found. Add one to get started!</Text>}
            />

            <TouchableOpacity style={styles.fab} onPress={() => handleOpenModal()}>
                <Plus color="#fff" size={24} />
            </TouchableOpacity>

            <Modal visible={isShareModalVisible} animationType="fade" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={[styles.shareModalContent, { backgroundColor: themeCardBg, borderColor: themeBorder }]}>
                        <Text style={[styles.modalTitle, { color: themeTextColor }]}>Link Partner & Share App</Text>
                        <Text style={[styles.modalSubtitle, { color: themeMutedText }]}>
                            Invite your partner to view and manage this account and link your entire workspaces together! They will see your accounts, joint transactions, custom categories, expense natures, and Spending Analytics.
                        </Text>

                        <Input
                            placeholder="partner@example.com"
                            value={shareEmail}
                            onChangeText={setShareEmail}
                            autoCapitalize="none"
                            keyboardType="email-address"
                        />

                        <View style={styles.modalButtons}>
                            <Button
                                title="Cancel"
                                variant="outline"
                                onPress={() => setIsShareModalVisible(false)}
                                style={{ flex: 1 }}
                            />
                            <Button
                                title="Share"
                                onPress={handleShareAccount}
                                isLoading={isSharing}
                                style={{ flex: 1 }}
                            />
                        </View>
                    </View>
                </View>
            </Modal>

            <Modal visible={isModalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalContainer}>
                    <View style={[styles.modalContent, { backgroundColor: themeCardBg, borderColor: themeBorder }]}>
                        <View style={styles.modalHeader}>
                            <Text style={[styles.modalTitle, { color: themeTextColor }]}>{editingAccount ? 'Edit Account' : 'New Account'}</Text>
                            {editingAccount && (
                                <TouchableOpacity onPress={handleDeleteAccount} style={styles.deleteButton}>
                                    <Trash2 color="#ef4444" size={20} />
                                </TouchableOpacity>
                            )}
                        </View>
                        <Input label="Account Name" placeholder="e.g. Main Bank" value={name} onChangeText={setName} />
                        <Input label="Initial Balance" placeholder="0.00" keyboardType="numeric" value={balance} onChangeText={setBalance} />

                        <Text style={[styles.label, { color: themeMutedText }]}>Account Type</Text>
                        <View style={styles.typeContainer}>
                            {['bank', 'cash', 'credit'].map((t) => (
                                <TouchableOpacity
                                    key={t}
                                    style={[styles.typeButton, { backgroundColor: themeCardBg, borderColor: themeBorder }, type === t && styles.typeButtonActive]}
                                    onPress={() => setType(t)}
                                >
                                    <Text style={[styles.typeText, { color: themeMutedText }, type === t && styles.typeTextActive]}>{t.toUpperCase()}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Button title={editingAccount ? 'Update Account' : 'Create Account'} onPress={handleSaveAccount} isLoading={isLoading} />
                        <Button title="Cancel" onPress={() => setIsModalVisible(false)} variant="outline" />
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    listContent: {
        padding: 16,
    },
    accountItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 16,
        backgroundColor: '#ffffff',
        borderRadius: 12,
        marginBottom: 12,
        borderWidth: 1,
        borderColor: '#e2e8f0',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 1,
    },
    accountName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#0f172a',
    },
    accountType: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 2,
    },
    accountBalance: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#0f172a',
    },
    emptyText: {
        textAlign: 'center',
        color: '#94a3b8',
        marginTop: 40,
    },
    fab: {
        position: 'absolute',
        bottom: 24,
        right: 24,
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#10b981',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        position: 'relative',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        textAlign: 'center',
        color: '#0f172a',
    },
    deleteButton: {
        position: 'absolute',
        right: 0,
        padding: 4,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#475569',
        marginBottom: 8,
    },
    typeContainer: {
        flexDirection: 'row',
        marginBottom: 20,
        gap: 8,
    },
    typeButton: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        backgroundColor: '#ffffff',
    },
    typeButtonActive: {
        backgroundColor: '#10b981',
        borderColor: '#10b981',
    },
    typeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#64748b',
    },
    typeTextActive: {
        color: '#ffffff',
    },
    shareButtonContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#10b981',
        paddingVertical: 6,
        paddingHorizontal: 12,
        borderRadius: 16,
        gap: 6,
        marginLeft: 12,
    },
    shareButtonText: {
        color: '#ffffff',
        fontSize: 12,
        fontWeight: '600',
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 24,
    },
    shareModalContent: {
        backgroundColor: '#ffffff',
        borderRadius: 16,
        padding: 24,
        borderWidth: 1,
        borderColor: '#e2e8f0',
    },
    modalSubtitle: {
        fontSize: 14,
        color: '#475569',
        marginBottom: 16,
        lineHeight: 20,
    },
    modalButtons: {
        flexDirection: 'row',
        gap: 12,
        marginTop: 16,
    },
});
