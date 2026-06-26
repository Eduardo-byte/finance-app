import React, { useState, useCallback } from 'react';
import { View, StyleSheet, TouchableOpacity, Alert, Modal, ActivityIndicator } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../services/supabase';
import { callEdgeFunction } from '../../services/api';
import { Tags, Trash2 } from 'lucide-react-native';
import { useAppTheme } from '../../theme';

// UI Components
import { AppText } from '../ui/AppText';
import { AppButton } from '../ui/AppButton';
import { AppSectionHeader } from '../ui/AppSectionHeader';
import { EmptyState } from '../ui/EmptyState';
import { Input } from '../ui/Input';

export const CategoriesTab = () => {
    const { colors, spacing, radius } = useAppTheme();
    const [isLoading, setIsLoading] = useState(true);
    const [categories, setCategories] = useState<any[]>([]);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [catName, setCatName] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const fetchCategories = useCallback(async () => {
        setIsLoading(true);
        try {
            const { data, error } = await supabase.from('categories').select('*').eq('type', 'expense').order('name');
            if (!error && data) {
                setCategories(data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useFocusEffect(useCallback(() => { fetchCategories(); }, [fetchCategories]));

    const handleCreateCategory = async () => {
        if (!catName.trim()) { Alert.alert('Error', 'Name is required'); return; }
        setIsSaving(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('No user');

            const { error } = await supabase.from('categories').insert({
                name: catName.trim(),
                type: 'expense',
                icon: 'tags',
                user_id: user.id
            });
            if (error) throw error;
            setIsModalVisible(false);
            fetchCategories();
            setCatName('');
        } catch {
            Alert.alert('Error', 'Failed to create category');
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) return <View style={styles.loading}><ActivityIndicator size="small" color={colors.primary} /></View>;

    return (
        <View style={styles.container}>
            <AppSectionHeader title="Expense Categories 🏷️" actionTitle="+ Category" onActionPress={() => setIsModalVisible(true)} />
            {categories.length > 0 ? (
                <View style={styles.chipRow}>
                    {categories.map((cat) => (
                        <View key={cat.id} style={[styles.chip, { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md }]}>
                            <Tags size={14} color={colors.primary} style={{ marginRight: 6 }} />
                            <AppText variant="caption" weight="bold" color="textPrimary">{cat.name}</AppText>
                        </View>
                    ))}
                </View>
            ) : (
                <EmptyState title="No categories found" description="Create personalized categories to classify your household cash flow." buttonTitle="Add Category" onButtonPress={() => setIsModalVisible(true)} />
            )}

            <Modal visible={isModalVisible} animationType="slide" transparent={true}>
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <View style={styles.modalHeader}>
                            <AppText variant="sectionTitle" weight="bold">New Category 🏷️</AppText>
                        </View>
                        <Input label="Category Name" placeholder="e.g. Gym Membership" value={catName} onChangeText={setCatName} />
                        <View style={styles.modalButtons}>
                            <AppButton title="Cancel" variant="outline" onPress={() => setIsModalVisible(false)} style={{ flex: 1, marginRight: spacing.sm }} />
                            <AppButton title="Create" onPress={handleCreateCategory} isLoading={isSaving} style={{ flex: 1 }} />
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { marginBottom: 20 },
    loading: { paddingVertical: 40, justifyContent: 'center', alignItems: 'center' },
    chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
    chip: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 12, borderWidth: 1 },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { borderTopLeftRadius: 24, borderTopRightRadius: 24, borderWidth: 1, padding: 24, paddingBottom: 40 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
    modalButtons: { flexDirection: 'row', marginTop: 20 }
});