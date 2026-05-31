import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Alert } from 'react-native';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { callEdgeFunction } from '../../services/api';
import { supabase } from '../../services/supabase';

interface TransactionFormProps {
    isVisible: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

const NATURE_OPTIONS = ['one-off', 'extra', 'essential', 'recurring'];

export const TransactionForm = ({ isVisible, onClose, onSuccess }: TransactionFormProps) => {
    const [amount, setAmount] = useState('');
    const [note, setNote] = useState('');
    const [type, setType] = useState<'income' | 'expense'>('expense');
    const [nature, setNature] = useState('one-off');
    const [accounts, setAccounts] = useState<any[]>([]);
    const [selectedAccount, setSelectedAccount] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        fetchAccounts();
    }, []);

    const fetchAccounts = async () => {
        const { data } = await supabase.from('accounts').select('*');
        if (data) {
            setAccounts(data);
            if (data.length > 0) setSelectedAccount(data[0].id);
        }
    };

    const handleSubmit = async () => {
        if (!amount || !selectedAccount) {
            Alert.alert('Error', 'Please enter an amount and select an account');
            return;
        }

        setIsLoading(true);
        try {
            await callEdgeFunction('manage-transactions', 'POST', {
                amount: parseFloat(amount),
                type,
                expense_nature: nature,
                account_id: selectedAccount,
                note,
                date: new Date().toISOString().split('T')[0],
            });
            onSuccess();
            onClose();
            // Reset form
            setAmount('');
            setNote('');
        } catch (error: any) {
            Alert.alert('Error', error.message);
        }
        setIsLoading(false);
    };

    return (
        <Modal visible={isVisible} animationType="slide" transparent={true}>
            <View style={styles.modalContainer}>
                <View style={styles.modalContent}>
                    <Text style={styles.title}>New Transaction</Text>

                    <ScrollView>
                        <View style={styles.typeContainer}>
                            <TouchableOpacity
                                style={[styles.typeButton, type === 'expense' && styles.typeButtonActive]}
                                onPress={() => setType('expense')}
                            >
                                <Text style={[styles.typeText, type === 'expense' && styles.typeTextActive]}>Expense</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.typeButton, type === 'income' && styles.typeButtonActive]}
                                onPress={() => setType('income')}
                            >
                                <Text style={[styles.typeText, type === 'income' && styles.typeTextActive]}>Income</Text>
                            </TouchableOpacity>
                        </View>

                        <Input
                            label="Amount"
                            placeholder="0.00"
                            keyboardType="numeric"
                            value={amount}
                            onChangeText={setAmount}
                        />

                        <Input
                            label="Note"
                            placeholder="What was this for?"
                            value={note}
                            onChangeText={setNote}
                        />

                        {type === 'expense' && (
                            <View style={styles.section}>
                                <Text style={styles.label}>Nature of Expense</Text>
                                <View style={styles.natureContainer}>
                                    {NATURE_OPTIONS.map((opt) => (
                                        <TouchableOpacity
                                            key={opt}
                                            style={[styles.natureButton, nature === opt && styles.natureButtonActive]}
                                            onPress={() => setNature(opt)}
                                        >
                                            <Text style={[styles.natureText, nature === opt && styles.natureTextActive]}>
                                                {opt.charAt(0).toUpperCase() + opt.slice(1)}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        )}

                        <View style={styles.section}>
                            <Text style={styles.label}>Account</Text>
                            {accounts.length > 0 ? (
                                accounts.map((acc) => (
                                    <TouchableOpacity
                                        key={acc.id}
                                        style={[styles.accountItem, selectedAccount === acc.id && styles.accountItemActive]}
                                        onPress={() => setSelectedAccount(acc.id)}
                                    >
                                        <Text style={selectedAccount === acc.id ? styles.accountTextActive : styles.accountText}>
                                            {acc.name} (${acc.balance.toFixed(2)})
                                        </Text>
                                    </TouchableOpacity>
                                ))
                            ) : (
                                <Text style={styles.emptyText}>No accounts found. Please add one first.</Text>
                            )}
                        </View>

                        <Button title="Save Transaction" onPress={handleSubmit} isLoading={isLoading} />
                        <Button title="Cancel" onPress={onClose} variant="outline" />
                    </ScrollView>
                </View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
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
        maxHeight: '90%',
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
    typeContainer: {
        flexDirection: 'row',
        marginBottom: 20,
        backgroundColor: '#f1f5f9',
        borderRadius: 8,
        padding: 4,
    },
    typeButton: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderRadius: 6,
    },
    typeButtonActive: {
        backgroundColor: '#fff',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    typeText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748b',
    },
    typeTextActive: {
        color: '#2563eb',
    },
    section: {
        marginVertical: 12,
    },
    label: {
        fontSize: 14,
        fontWeight: '500',
        color: '#475569',
        marginBottom: 8,
    },
    natureContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    natureButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        marginRight: 8,
        marginBottom: 8,
    },
    natureButtonActive: {
        backgroundColor: '#2563eb',
        borderColor: '#2563eb',
    },
    natureText: {
        fontSize: 12,
        color: '#64748b',
    },
    natureTextActive: {
        color: '#fff',
    },
    accountItem: {
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        marginBottom: 8,
    },
    accountItemActive: {
        borderColor: '#2563eb',
        backgroundColor: '#eff6ff',
    },
    accountText: {
        color: '#1e293b',
    },
    accountTextActive: {
        color: '#2563eb',
        fontWeight: '600',
    },
    emptyText: {
        color: '#94a3b8',
        fontStyle: 'italic',
    },
});
