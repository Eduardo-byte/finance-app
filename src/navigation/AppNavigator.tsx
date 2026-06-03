import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AppTabsParamList } from '../types/navigation';
import { DashboardScreen } from '../screens/DashboardScreen';
import { TogetherScreen } from '../screens/TogetherScreen';
import { TransactionsScreen } from '../screens/TransactionsScreen';
import { AnalyticsScreen } from '../screens/AnalyticsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { LayoutDashboard, Wallet, ArrowLeftRight, Settings, PieChart, Heart } from 'lucide-react-native';
import { useThemeStore } from '../store/useThemeStore';

const Tab = createBottomTabNavigator<AppTabsParamList>();

export const AppNavigator = () => {
    const { isDarkMode } = useThemeStore();
    const themeCardBg = isDarkMode ? '#111827' : '#ffffff';
    const themeBorder = isDarkMode ? '#1e293b' : '#e2e8f0';
    const themeTextColor = isDarkMode ? '#ffffff' : '#0f172a';

    return (
        <Tab.Navigator
            screenOptions={{
                tabBarActiveTintColor: '#10b981',
                tabBarInactiveTintColor: '#64748b',
                tabBarStyle: {
                    backgroundColor: themeCardBg,
                    borderTopColor: themeBorder,
                },
                headerStyle: {
                    backgroundColor: themeCardBg,
                    borderBottomColor: themeBorder,
                    borderBottomWidth: 1,
                    elevation: 0,
                    shadowOpacity: 0,
                },
                headerTitleStyle: {
                    color: themeTextColor,
                    fontWeight: 'bold',
                },
            }}
        >
            <Tab.Screen
                name="Dashboard"
                component={DashboardScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <LayoutDashboard color={color} size={size} />,
                }}
            />
            <Tab.Screen
                name="Together"
                component={TogetherScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <Heart color={color} size={size} />,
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
                name="Settings"
                component={SettingsScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
                }}
            />
        </Tab.Navigator>
    );
};
