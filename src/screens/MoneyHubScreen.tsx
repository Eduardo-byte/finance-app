import React, { useState } from 'react';
import { View, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useAppTheme } from '../theme';
import { Settings, Wallet, Flame, Calendar, Coins, Tags } from 'lucide-react-native';

import { AppScreen } from '../components/ui/AppScreen';
import { AppText } from '../components/ui/AppText';
import { AppIconButton } from '../components/ui/AppIconButton';

// Modular Hub Components
import { AccountsTab } from '../components/money-hub/AccountsTab';
import { BudgetsTab } from '../components/money-hub/BudgetsTab';
import { BillsTab } from '../components/money-hub/BillsTab';
import { SavingsTab } from '../components/money-hub/SavingsTab';
import { CategoriesTab } from '../components/money-hub/CategoriesTab';

type HubTab = 'accounts' | 'budgets' | 'bills' | 'savings' | 'categories';

export const MoneyHubScreen = ({ navigation }: { navigation: any }) => {
    const { colors, spacing, radius } = useAppTheme();
    const [activeTab, setActiveTab] = useState<HubTab>('accounts');

    const tabs = [
        { id: 'accounts' as HubTab, label: 'Accounts', icon: <Wallet size={16} color={activeTab === 'accounts' ? colors.surface : colors.textSecondary} /> },
        { id: 'budgets' as HubTab, label: 'Budgets', icon: <Flame size={16} color={activeTab === 'budgets' ? colors.surface : colors.textSecondary} /> },
        { id: 'bills' as HubTab, label: 'Bills', icon: <Calendar size={16} color={activeTab === 'bills' ? colors.surface : colors.textSecondary} /> },
        { id: 'savings' as HubTab, label: 'Savings', icon: <Coins size={16} color={activeTab === 'savings' ? colors.surface : colors.textSecondary} /> },
        { id: 'categories' as HubTab, label: 'Categories', icon: <Tags size={16} color={activeTab === 'categories' ? colors.surface : colors.textSecondary} /> },
    ];

    const renderTabContent = () => {
        switch (activeTab) {
            case 'accounts':
                return <AccountsTab />;
            case 'budgets':
                return <BudgetsTab />;
            case 'bills':
                return <BillsTab />;
            case 'savings':
                return <SavingsTab />;
            case 'categories':
                return <CategoriesTab />;
            default:
                return null;
        }
    };

    return (
        <AppScreen scrollable={true} withSafeArea={true} containerStyle={{ backgroundColor: colors.background }}>
            <View style={[styles.header, { padding: spacing.md }]}>
                <View>
                    <AppText variant="screenTitle" weight="bold">Money Hub 💼</AppText>
                    <AppText variant="caption" color="textSecondary" style={{ marginTop: 2 }}>Central Command for Budgets & Accounts</AppText>
                </View>
                <AppIconButton icon={<Settings color={colors.primary} size={20} />} onPress={() => navigation.navigate('Settings')} />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.tabBar, { paddingHorizontal: spacing.md }]}>
                {tabs.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                        <TouchableOpacity
                            key={tab.id}
                            style={[styles.tabButton, { backgroundColor: isActive ? colors.primary : colors.surface, borderColor: colors.border, borderRadius: radius.md, marginRight: spacing.xs }]}
                            onPress={() => setActiveTab(tab.id)}
                        >
                            {tab.icon}
                            <AppText variant="caption" weight="bold" color={isActive ? 'white' : 'textSecondary'} style={{ marginLeft: spacing.xs }}>{tab.label}</AppText>
                        </TouchableOpacity>
                    );
                })}
            </ScrollView>

            <View style={{ paddingHorizontal: spacing.md, marginTop: spacing.md }}>{renderTabContent()}</View>
        </AppScreen>
    );
};

const styles = StyleSheet.create({
    header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    tabBar: { flexDirection: 'row', paddingVertical: 4 },
    tabButton: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, paddingHorizontal: 14, borderWidth: 1 }
});