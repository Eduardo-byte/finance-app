import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView, Alert, Platform } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Trash2, Calendar, Plus } from 'lucide-react-native';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { callEdgeFunction } from '../../services/api';
import { supabase } from '../../services/supabase';
import AppLogger from '../../utils/logger';
import { useAppTheme } from '../../theme';

interface TransactionFormProps {
    isVisible: boolean;
    onClose: () => void;
    onSuccess: () => void;
    initialData?: any;
}

export const TransactionForm = ({ isVisible, onClose, onSuccess, initialData }: TransactionFormProps) => {
    const [amount, setAmount] = useState('');
    const [note, setNote] = useState('');
    const [type, setType] = useState<'income' | 'expense'>('expense');
    const [nature, setNature] = useState('one-off');
    const [accounts, setAccounts] = useState<any[]>([]);
    const [selectedAccount, setSelectedAccount] = useState('');
    const [categories, setCategories] = useState<any[]>([]);
    const [selectedCategory, setSelectedCategory] = useState('');
    const [isAddingCategory, setIsAddingCategory] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [natures, setNatures] = useState<any[]>([]);
    const [isAddingNature, setIsAddingNature] = useState(false);
    const [newNatureName, setNewNatureName] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [date, setDate] = useState(new Date());
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [isHidden, setIsHidden] = useState(false);

    const { colors, isDarkMode } = useAppTheme();
    const themeCardBg = colors.surface;
    const themeBorder = colors.border;
    const themeTextColor = colors.textPrimary;
    const themeMutedText = colors.textSecondary;

    const fetchAccounts = useCallback(async () => {
        const { data } = await supabase.from('accounts').select('*');
        if (data) {
            setAccounts(data);
            if (!initialData && data.length > 0) setSelectedAccount(data[0].id);
        }
    }, [initialData]);

    const fetchCategories = useCallback(async () => {
        const { data } = await supabase.from('categories').select('*').order('name');
        if (data) {
            setCategories(data);
            if (!initialData && data.length > 0) setSelectedCategory(data[0].id);
        }
    }, [initialData]);

    const fetchNatures = useCallback(async () => {
        const { data, error } = await supabase.from('expense_natures').select('*').order('name');
        if (error) {
            console.error('Error fetching natures:', error);
        } else if (data) {
            // De-duplicate natures by name (case-insensitive) to prevent partner seeded duplication
            const uniqueNatures: any[] = [];
            const seenNames = new Set();
            for (const item of data) {
                const normalized = item.name.trim().toLowerCase();
                if (!seenNames.has(normalized)) {
                    seenNames.add(normalized);
                    uniqueNatures.push(item);
                }
            }
            setNatures(uniqueNatures);
            if (!initialData && uniqueNatures.length > 0) {
                const hasOneOff = uniqueNatures.some(n => n.name === 'one-off');
                setNature(hasOneOff ? 'one-off' : uniqueNatures[0].name);
            }
        }
    }, [initialData]);

    useEffect(() => {
        if (isVisible) {
            fetchAccounts();
            fetchCategories();
            fetchNatures();
        }
    }, [isVisible, fetchAccounts, fetchCategories, fetchNatures]);

    useEffect(() => {
        if (initialData) {
            setAmount(Math.abs(initialData.amount).toString());
            setNote(initialData.note || '');
            setType(initialData.type);
            setNature(initialData.expense_nature || 'one-off');
            setSelectedAccount(initialData.account_id);
            setSelectedCategory(initialData.category_id || '');
            setIsHidden(initialData.is_hidden || false);
            if (initialData.date) {
                setDate(new Date(initialData.date));
            }
        } else {
            setAmount('');
            setNote('');
            setType('expense');
            setNature('one-off');
            setIsHidden(false);
            setDate(new Date());
            if (accounts.length > 0) setSelectedAccount(accounts[0].id);
        }
    }, [initialData, isVisible, accounts]);

    const handleAddNature = async () => {
        if (!newNatureName.trim()) return;

        setIsLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data, error } = await supabase
                    .from('expense_natures')
                    .insert({
                        name: newNatureName.trim().toLowerCase(),
                        user_id: user.id,
                    })
                    .select()
                    .single();

                if (error) {
                    Alert.alert('Error', error.message);
                } else if (data) {
                    setNatures(prev => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
                    setNature(data.name);
                    setNewNatureName('');
                    setIsAddingNature(false);
                }
            }
        } catch (err: any) {
            Alert.alert('Error', err.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleAddCategory = async () => {
        if (!newCategoryName.trim()) return;

        setIsLoading(true);
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            const { data, error } = await supabase
                .from('categories')
                .insert({
                    name: newCategoryName.trim(),
                    user_id: user.id,
                    type
                })
                .select()
                .single();

            if (error) {
                Alert.alert('Error', error.message);
            } else if (data) {
                setCategories(prev => [...prev, data].sort((a, b) => a.name.localeCompare(b.name)));
                setSelectedCategory(data.id);
                setNewCategoryName('');
                setIsAddingCategory(false);
            }
        }
        setIsLoading(false);
    };

    const onDateChange = (event: any, selectedDate?: Date) => {
        const currentDate = selectedDate || date;
        setShowDatePicker(Platform.OS === 'ios');
        setDate(currentDate);
    };

    const handleSubmit = async () => {
        if (!amount || !selectedAccount) {
            Alert.alert('Error', 'Please enter an amount and select an account');
            return;
        }

        const formattedDate = date.toISOString().split('T')[0];

        setIsLoading(true);
        try {
            const transactionData: any = {
                amount: parseFloat(amount),
                type,
                expense_nature: nature,
                account_id: selectedAccount,
                category_id: selectedCategory || null,
                note,
                date: formattedDate,
                is_hidden: isHidden,
            };

            AppLogger.info('Submitting transaction:', transactionData);

            if (initialData) {
                await callEdgeFunction('manage-transactions', 'PUT', {
                    id: initialData.id,
                    ...transactionData,
                });
            } else {
                await callEdgeFunction('manage-transactions', 'POST', transactionData);
            }
            onSuccess();
            onClose();
        } catch (error: any) {
            Alert.alert('Error', error.message);
        }
        setIsLoading(false);
    };

    const handleDelete = async () => {
        if (!initialData) return;

        Alert.alert('Delete Transaction', 'Are you sure you want to delete this transaction?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                    setIsLoading(true);
                    try {
                        await callEdgeFunction('manage-transactions', 'DELETE', { id: initialData.id });
                        onSuccess();
                        onClose();
                    } catch (error: any) {
                        Alert.alert('Error', error.message);
                    }
                    setIsLoading(false);
                },
            },
        ]);
    };

    return (
        <Modal visible={isVisible} animationType="slide" transparent={true}>
            <View style={styles.modalContainer}>
                <View style={[styles.modalContent, { backgroundColor: themeCardBg, borderColor: themeBorder }]}>
                    <View style={styles.header}>
                        <Text style={[styles.title, { color: themeTextColor }]}>{initialData ? 'Edit Transaction' : 'New Transaction'}</Text>
                        {initialData && (
                            <TouchableOpacity onPress={handleDelete} style={styles.deleteButton}>
                                <Trash2 color="#ef4444" size={20} />
                            </TouchableOpacity>
                        )}
                    </View>

                    <ScrollView>
                        <View style={[styles.typeContainer, { backgroundColor: isDarkMode ? '#1e293b' : '#f1f5f9' }]}>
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

                        <View style={styles.section}>
                            <Text style={[styles.label, { color: themeTextColor }]}>Date</Text>
                            <TouchableOpacity
                                style={[styles.dateSelector, { backgroundColor: themeCardBg, borderColor: themeBorder }]}
                                onPress={() => setShowDatePicker(true)}
                            >
                                <Calendar size={20} color="#64748b" />
                                <Text style={[styles.dateText, { color: themeTextColor }]}>
                                    {date.toLocaleDateString()}
                                </Text>
                            </TouchableOpacity>
                            {showDatePicker && (
                                <DateTimePicker
                                    value={date}
                                    mode="date"
                                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                                    onChange={onDateChange}
                                />
                            )}
                        </View>

                        <View style={styles.section}>
                            <TouchableOpacity
                                style={styles.privacyContainer}
                                onPress={() => setIsHidden(!isHidden)}
                            >
                                <View style={[styles.checkbox, { borderColor: themeBorder }, isHidden && styles.checkboxChecked]}>
                                    {isHidden && <View style={styles.checkboxInner} />}
                                </View>
                                <Text style={[styles.privacyText, { color: themeMutedText }]}>Hide from shared partners</Text>
                            </TouchableOpacity>
                        </View>

                        <View style={styles.section}>
                            <View style={styles.labelContainer}>
                                <Text style={[styles.label, { color: themeTextColor }]}>Category</Text>
                                <TouchableOpacity onPress={() => setIsAddingCategory(!isAddingCategory)}>
                                    <Plus size={20} color="#10b981" />
                                </TouchableOpacity>
                            </View>

                            {isAddingCategory ? (
                                <View style={styles.addCategoryRow}>
                                    <Input
                                        placeholder="New category name"
                                        value={newCategoryName}
                                        onChangeText={setNewCategoryName}
                                        containerStyle={{ flex: 1, marginBottom: 0 }}
                                    />
                                    <Button
                                        title="Add"
                                        onPress={handleAddCategory}
                                        style={styles.addButton}
                                    />
                                </View>
                            ) : null}

                            <View style={styles.categoryContainer}>
                                {categories.length > 0 ? (
                                    categories
                                        .filter(cat => cat.type === type)
                                        .map((cat) => (
                                            <TouchableOpacity
                                                key={cat.id}
                                                style={[styles.categoryButton, { backgroundColor: themeCardBg, borderColor: themeBorder }, selectedCategory === cat.id && styles.categoryButtonActive]}
                                                onPress={() => setSelectedCategory(cat.id)}
                                            >
                                                <Text style={[styles.categoryText, { color: themeMutedText }, selectedCategory === cat.id && styles.categoryTextActive]}>
                                                    {cat.name}
                                                </Text>
                                            </TouchableOpacity>
                                        ))
                                ) : (
                                    <Text style={[styles.emptyText, { color: themeMutedText }]}>No categories found for this type.</Text>
                                )}
                            </View>
                        </View>

                        {type === 'expense' && (
                            <View style={styles.section}>
                                <View style={styles.labelContainer}>
                                    <Text style={[styles.label, { color: themeTextColor }]}>Nature of Expense</Text>
                                    <TouchableOpacity onPress={() => setIsAddingNature(!isAddingNature)}>
                                        <Plus size={20} color="#10b981" />
                                    </TouchableOpacity>
                                </View>

                                {isAddingNature ? (
                                    <View style={styles.addCategoryRow}>
                                        <Input
                                            placeholder="New nature name"
                                            value={newNatureName}
                                            onChangeText={setNewNatureName}
                                            containerStyle={{ flex: 1, marginBottom: 0 }}
                                        />
                                        <Button
                                            title="Add"
                                            onPress={handleAddNature}
                                            style={styles.addButton}
                                        />
                                    </View>
                                ) : null}

                                <View style={styles.natureContainer}>
                                    {natures.map((opt) => (
                                        <TouchableOpacity
                                            key={opt.id || opt.name}
                                            style={[styles.natureButton, { backgroundColor: themeCardBg, borderColor: themeBorder }, nature === opt.name && styles.natureButtonActive]}
                                            onPress={() => setNature(opt.name)}
                                        >
                                            <Text style={[styles.natureText, { color: themeMutedText }, nature === opt.name && styles.natureTextActive]}>
                                                {opt.name.charAt(0).toUpperCase() + opt.name.slice(1)}
                                            </Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        )}

                        <View style={styles.section}>
                            <Text style={[styles.label, { color: themeTextColor }]}>Account</Text>
                            {accounts.length > 0 ? (
                                accounts.map((acc) => (
                                    <TouchableOpacity
                                        key={acc.id}
                                        style={[styles.accountItem, { backgroundColor: themeCardBg, borderColor: themeBorder }, selectedAccount === acc.id && { borderColor: colors.primary, backgroundColor: isDarkMode ? '#052e16' : '#e6fbf4' }]}
                                        onPress={() => setSelectedAccount(acc.id)}
                                    >
                                        <Text style={selectedAccount === acc.id ? styles.accountTextActive : [styles.accountText, { color: themeTextColor }]}>
                                            {acc.name} (${acc.balance.toFixed(2)})
                                        </Text>
                                    </TouchableOpacity>
                                ))
                            ) : (
                                <Text style={[styles.emptyText, { color: themeMutedText }]}>No accounts found. Please add one first.</Text>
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
        backgroundColor: '#ffffff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        padding: 24,
        maxHeight: '90%',
        borderWidth: 1,
        borderColor: '#cbd5e1',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 20,
        position: 'relative',
    },
    title: {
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
        backgroundColor: '#10b981',
    },
    typeText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748b',
    },
    typeTextActive: {
        color: '#ffffff',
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
        backgroundColor: '#ffffff',
    },
    natureButtonActive: {
        backgroundColor: '#10b981',
        borderColor: '#10b981',
    },
    natureText: {
        fontSize: 12,
        color: '#64748b',
    },
    natureTextActive: {
        color: '#ffffff',
    },
    accountItem: {
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        marginBottom: 8,
        backgroundColor: '#ffffff',
    },
    accountItemActive: {
        borderColor: '#10b981',
        backgroundColor: '#eff6ff',
    },
    accountText: {
        color: '#1e293b',
    },
    accountTextActive: {
        color: '#10b981',
        fontWeight: '600',
    },
    dateSelector: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 8,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        backgroundColor: '#ffffff',
        gap: 8,
    },
    dateText: {
        fontSize: 16,
        color: '#1e293b',
    },
    privacyContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 4,
    },
    privacyText: {
        fontSize: 14,
        color: '#475569',
    },
    checkbox: {
        width: 20,
        height: 20,
        borderRadius: 4,
        borderWidth: 2,
        borderColor: '#cbd5e1',
        justifyContent: 'center',
        alignItems: 'center',
    },
    checkboxChecked: {
        borderColor: '#10b981',
        backgroundColor: '#10b981',
    },
    checkboxInner: {
        width: 10,
        height: 10,
        borderRadius: 2,
        backgroundColor: '#ffffff',
    },
    labelContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    addCategoryRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginBottom: 12,
    },
    addButton: {
        paddingHorizontal: 16,
        height: 48,
        justifyContent: 'center',
    },
    categoryContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
    },
    categoryButton: {
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#cbd5e1',
        marginRight: 8,
        marginBottom: 8,
        backgroundColor: '#ffffff',
    },
    categoryButtonActive: {
        backgroundColor: '#10b981',
        borderColor: '#10b981',
    },
    categoryText: {
        fontSize: 12,
        color: '#64748b',
    },
    categoryTextActive: {
        color: '#ffffff',
    },
    emptyText: {
        color: '#94a3b8',
        fontStyle: 'italic',
    },
});
