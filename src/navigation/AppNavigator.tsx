import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { AppTabsParamList, AppStackParamList } from '../types/navigation';
import { DashboardScreen } from '../screens/DashboardScreen';
import { MoneyHubScreen } from '../screens/MoneyHubScreen';
import { TransactionsScreen } from '../screens/TransactionsScreen';
import { AnalyticsScreen } from '../screens/AnalyticsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { AiChatScreen } from '../screens/AiChatScreen';
import { LayoutDashboard, ArrowLeftRight, PieChart, Wallet, Sparkles } from 'lucide-react-native';
import { useAppTheme } from '../theme';

const Tab = createBottomTabNavigator<AppTabsParamList>();
const Stack = createNativeStackNavigator<AppStackParamList>();

const MainTabsNavigator = () => {
    const { colors } = useAppTheme();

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
                name="AiAssistant"
                component={AiChatScreen}
                options={{
                    title: 'AI Assistant',
                    headerTitle: 'AI Financial Assistant 🤖',
                    tabBarIcon: ({ color, size }) => <Sparkles color={color} size={size} />,
                }}
            />
            <Tab.Screen
                name="MoneyHub"
                component={MoneyHubScreen}
                options={{
                    title: 'Money Hub',
                    headerShown: false,
                    tabBarIcon: ({ color, size }) => <Wallet color={color} size={size} />,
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
        </Tab.Navigator>
    );
};

export const AppNavigator = () => {
    const { colors } = useAppTheme();

    return (
        <Stack.Navigator>
            <Stack.Screen
                name="MainTabs"
                component={MainTabsNavigator}
                options={{ headerShown: false }}
            />
            <Stack.Screen
                name="Settings"
                component={SettingsScreen}
                options={{
                    title: 'Settings Cog ⚙️',
                    headerStyle: {
                        backgroundColor: colors.surface,
                    },
                    headerTintColor: colors.textPrimary,
                    headerTitleStyle: {
                        fontWeight: 'bold',
                    },
                }}
            />
        </Stack.Navigator>
    );
};
