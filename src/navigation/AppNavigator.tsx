import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AppTabsParamList } from '../types/navigation';
import { DashboardScreen } from '../screens/DashboardScreen';
import { TogetherScreen } from '../screens/TogetherScreen';
import { BudgetsScreen } from '../screens/BudgetsScreen';
import { TransactionsScreen } from '../screens/TransactionsScreen';
import { AnalyticsScreen } from '../screens/AnalyticsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { AiChatScreen } from '../screens/AiChatScreen';
import { LayoutDashboard, ArrowLeftRight, Settings, PieChart, Heart, Flame, Wallet, Sparkles } from 'lucide-react-native';
import { useAppTheme } from '../theme';

const Tab = createBottomTabNavigator<AppTabsParamList>();

export const AppNavigator = () => {
    const { colors, radius } = useAppTheme();

    return (
        <Tab.Navigator
            screenOptions={{
                tabBarHideOnKeyboard: true,
                tabBarActiveTintColor: colors.primary,
                tabBarInactiveTintColor: colors.textSecondary,
                tabBarStyle: {
                    backgroundColor: colors.surface,
                    borderTopColor: colors.border,
                    elevation: 8,
                    shadowOpacity: 0.1,
                    shadowOffset: { width: 0, height: -2 },
                },
                headerStyle: {
                    backgroundColor: colors.surface,
                    borderBottomColor: colors.border,
                    borderBottomWidth: 1,
                    elevation: 0,
                    shadowOpacity: 0,
                },
                headerTitleStyle: {
                    color: colors.textPrimary,
                    fontWeight: 'bold',
                },
            }}
        >
            <Tab.Screen
                name="Dashboard"
                component={DashboardScreen}
                options={{
                    headerShown: false,
                    tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} />,
                }}
            />
            <Tab.Screen
                name="Together"
                component={TogetherScreen}
                options={{
                    title: 'Accounts',
                    tabBarIcon: ({ color, size }) => <Wallet color={color} size={size} />,
                }}
            />
            <Tab.Screen
                name="Budgets"
                component={BudgetsScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <Flame color={color} size={size} />,
                }}
            />
            <Tab.Screen
                name="Transactions"
                component={TransactionsScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <ArrowLeftRight color={color} size={size} />,
                }}
            />
            <Tab.Screen
                name="Analytics"
                component={AnalyticsScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <PieChart color={color} size={size} />,
                }}
            />
            <Tab.Screen
                name="AiChat"
                component={AiChatScreen}
                options={{
                    title: 'AI Chat',
                    tabBarIcon: ({ color, size }) => <Sparkles color={color} size={size} />,
                }}
            />
            <Tab.Screen
                name="Settings"
                component={SettingsScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
                }}
            />
        </Tab.Navigator>
    );
};
