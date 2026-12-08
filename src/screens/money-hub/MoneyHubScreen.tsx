import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { useAppTheme } from "../../theme";
import {
  Settings,
  Wallet,
  Flame,
  Calendar,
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
import { SavingsTab } from "../../components/money-hub/SavingsTab";
import { CategoriesTab } from "../../components/money-hub/CategoriesTab";

type HubTab = "accounts" | "budgets" | "bills" | "savings" | "categories";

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
        />
      </View>

      {/* Premium iOS-style Capsule Segmented Control (occupies 100% width) */}
      <View
        style={[
          styles.tabBar,
          {
            backgroundColor: colors.surfaceMuted,
            borderRadius: radius.lg,
            marginHorizontal: spacing.md,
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
            >
              {tab.icon}
              <AppText
                variant="caption"
                weight="bold"
                color={isActive ? "textPrimary" : "textSecondary"}
                style={{ marginTop: 4, fontSize: 10 }}
              >
                {tab.label}
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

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
  tabBar: {
    flexDirection: "row",
    padding: 4,
    alignItems: "center",
    justifyContent: "space-between",
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
});
