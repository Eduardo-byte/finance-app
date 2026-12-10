import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity, ScrollView } from "react-native";
import { useAppTheme } from "../../theme";
import {
  Settings,
  Wallet,
  Flame,
  Calendar,
  CreditCard,
  Coins,
  Tags,
} from "lucide-react-native";

import { AppScreen } from "../../components/ui/AppScreen";
import { AppText } from "../../components/ui/AppText";
import { AppIconButton } from "../../components/ui/AppIconButton";

// Modular Hub Components
import { AccountsTab } from "../../components/money-hub/AccountsTab";
import { BudgetsTab } from "../../components/money-hub/BudgetsTab";
import { BillsAndCalendarTab } from "../../components/money-hub/BillsAndCalendarTab";
import { DebtsTab } from "../../components/money-hub/DebtsTab";
import { SavingsTab } from "../../components/money-hub/SavingsTab";
import { CategoriesTab } from "../../components/money-hub/CategoriesTab";

type HubTab =
  | "accounts"
  | "budgets"
  | "bills"
  | "debts"
  | "savings"
  | "categories";

export const MoneyHubScreen = ({ navigation }: { navigation: any }) => {
  const { colors, spacing, radius } = useAppTheme();
  const [activeTab, setActiveTab] = useState<HubTab>("accounts");

  const tabs = [
    {
      id: "accounts" as HubTab,
      label: "Accounts",
      icon: (
        <Wallet
          size={16}
          color={
            activeTab === "accounts" ? colors.primary : colors.textSecondary
          }
        />
      ),
    },
    {
      id: "budgets" as HubTab,
      label: "Budgets",
      icon: (
        <Flame
          size={16}
          color={
            activeTab === "budgets" ? colors.primary : colors.textSecondary
          }
        />
      ),
    },
    {
      id: "bills" as HubTab,
      label: "Calendar",
      icon: (
        <Calendar
          size={16}
          color={activeTab === "bills" ? colors.primary : colors.textSecondary}
        />
      ),
    },
    {
      id: "debts" as HubTab,
      label: "Debts",
      icon: (
        <CreditCard
          size={16}
          color={activeTab === "debts" ? colors.primary : colors.textSecondary}
        />
      ),
    },
    {
      id: "savings" as HubTab,
      label: "Savings",
      icon: (
        <Coins
          size={16}
          color={
            activeTab === "savings" ? colors.primary : colors.textSecondary
          }
        />
      ),
    },
    {
      id: "categories" as HubTab,
      label: "Categories",
      icon: (
        <Tags
          size={16}
          color={
            activeTab === "categories" ? colors.primary : colors.textSecondary
          }
        />
      ),
    },
  ];

  const renderTabContent = () => {
    switch (activeTab) {
      case "accounts":
        return <AccountsTab />;
      case "budgets":
        return <BudgetsTab />;
      case "bills":
        return <BillsAndCalendarTab />;
      case "debts":
        return <DebtsTab />;
      case "savings":
        return <SavingsTab />;
      case "categories":
        return <CategoriesTab />;
      default:
        return null;
    }
  };

  return (
    <AppScreen
      scrollable={true}
      withSafeArea={true}
      containerStyle={{ backgroundColor: colors.background }}
    >
      <View style={[styles.header, { padding: spacing.md }]}>
        <View>
          <AppText variant="screenTitle" weight="bold">
            Money Hub
          </AppText>
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: 2 }}
          >
            Central Command for Budgets & Accounts
          </AppText>
        </View>
        <AppIconButton
          icon={<Settings color={colors.primary} size={20} />}
          onPress={() => navigation.navigate("Settings")}
          accessibilityLabel="Open app settings"
        />
      </View>

      {/* Horizontally scrollable capsule segmented control across all 6 Money Hub tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.tabBarScroll, { marginHorizontal: spacing.md }]}
        contentContainerStyle={[
          styles.tabBar,
          {
            backgroundColor: colors.surfaceMuted,
            borderRadius: radius.lg,
          },
        ]}
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <TouchableOpacity
              key={tab.id}
              style={[
                styles.tabButton,
                {
                  backgroundColor: isActive ? colors.surface : "transparent",
                  borderRadius: radius.md,
                  shadowColor: isActive ? "#000" : "transparent",
                  shadowOpacity: isActive ? 0.05 : 0,
                  shadowRadius: isActive ? 2 : 0,
                  shadowOffset: { width: 0, height: 1 },
                  elevation: isActive ? 1 : 0,
                },
              ]}
              onPress={() => setActiveTab(tab.id)}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: isActive }}
            >
              {tab.icon}
              <AppText
                variant="caption"
                weight="bold"
                color={isActive ? "textPrimary" : "textSecondary"}
                style={{ marginTop: 4, fontSize: 11 }}
              >
                {tab.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <View style={{ paddingHorizontal: spacing.md, marginTop: spacing.md }}>
        {renderTabContent()}
      </View>
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  tabBarScroll: {
    flexGrow: 0,
    flexShrink: 0,
  },
  tabBar: {
    flexDirection: "row",
    padding: 4,
    alignItems: "center",
    gap: 4,
  },
  tabButton: {
    minWidth: 74,
    minHeight: 48,
    paddingHorizontal: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
});
