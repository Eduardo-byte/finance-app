import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, RefreshControl, Modal, Alert } from 'react-native';
import { supabase } from '../services/supabase';
import { Plus } from 'lucide-react-native';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

export const AccountsScreen = () => {
    const [accounts, setAccounts] = useState<any[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [name, setName] = useState('');
    const [type, setType] = useState('bank');
    const [balance, setBalance] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const fetchAccounts = useCallback(async () => {
        const { data, error } = await supabase.from('accounts').select('*').order('created_at', { ascending: false });
        if (error) console.error(error);
        else setAccounts(data || []);
    }, []);

    useEffect(() => {
        fetchAccounts();
    }, [fetchAccounts]);

    const onRefresh = async () => {
        setRefreshing(true);
        await fetchAccounts();
        setRefreshing(false);
    };

    const handleAddAccount = async () => {
        if (!name || !balance) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        setIsLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        const { error } = await supabase.from('accounts').insert({
            name,
            type,
            balance: parseFloat(balance),
            user_id: user?.id,
        });

        if (error) {
            Alert.alert('Error', error.message);
        } else {
            setIsModalVisible(false);
            setName('');
            setBalance('');
            fetchAccounts();
        }
        setIsLoading(false);
    };

    const renderItem = ({ item }: { item: any }) => (
        <View style={styles.accountItem}>
            <View>
                <Text style={styles.accountName}>{item.name}</Text>
                <Text style={styles.accountType}>{item.type.toUpperCase()}</Text>
            </View>
            <Text style={styles.accountBalance}>${item.balance.toFixed(2)}</Text>
        </View>
    );

    return (
        <View style={styles.container}>
            <FlatList
                data={accounts}
                keyExtractor={(item) => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.listContent}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                ListEmptyComponent={<Text style={styles.emptyText}>No accounts found. Add one to get started!</Text>}
            />

            <TouchableOpacity style={styles.fab} onPress={() => setIsModalVisible(true)}>
                <Plus color="#fff" size={24} />
            </TouchableOpacity>

            <Modal visible={isModalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalContainer}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>New Account</Text>
                        <Input label="Account Name" placeholder="e.g. Main Bank" value={name} onChangeText={setName} />
                        <Input label="Initial Balance" placeholder="0.00" keyboardType="numeric" value={balance} onChangeText={setBalance} />

                        <Text style={styles.label}>Account Type</Text>
                        <View style={styles.typeContainer}>
                            {['bank', 'cash', 'credit'].map((t) => (
                                <TouchableOpacity
                                    key={t}
                                    style={[styles.typeButton, type === t && styles.typeButtonActive]}
                                    onPress={() => setType(t)}
                                >
                                    <Text style={[styles.typeText, type === t && styles.typeTextActive]}>{t.toUpperCase()}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        <Button title="Create Account" onPress={handleAddAccount} isLoading={isLoading} />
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
        backgroundColor: '#fff',
        borderRadius: 12,
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 5,
        elevation: 1,
    },
    accountName: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1e293b',
    },
    accountType: {
        fontSize: 12,
        color: '#64748b',
        marginTop: 2,
    },
    accountBalance: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1e293b',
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
        backgroundColor: '#2563eb',
        justifyContent: 'center',
        alignItems: 'center',
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
    },
    modalContainer: {
        flex: 1,
        justifyContent: 'flex-end',
        backgroundColor: 'rgba(0,0,0,0.5)',
    },
    modalContent: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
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
    },
    typeButtonActive: {
        backgroundColor: '#2563eb',
        borderColor: '#2563eb',
    },
    typeText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#64748b',
    },
    typeTextActive: {
        color: '#fff',
    },
});
