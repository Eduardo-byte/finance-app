import React, { useState, useCallback, useEffect } from "react";
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  Sun,
  Moon,
  Award,
  ChevronRight,
  TrendingUp,
  Sparkles,
  Settings,
} from "lucide-react-native";
import { useAuthStore } from "../../store/useAuthStore";
import { useAppTheme } from "../../theme";
import { DashboardService } from "../../services/dashboard/dashboard";
import { useSettingsStore } from "../../store/useSettingsStore";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import { useThemeStore } from "../../store/useThemeStore";

// UI Components
import { AppScreen } from "../../components/ui/AppScreen";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { AppIconButton } from "../../components/ui/AppIconButton";
import { AppBadge } from "../../components/ui/AppBadge";
import { AppProgressBar } from "../../components/ui/AppProgressBar";
import { AmountText } from "../../components/ui/AmountText";
import { ListRow } from "../../components/ui/ListRow";
import { StatCard } from "../../components/ui/StatCard";
import { EmptyState } from "../../components/ui/EmptyState";
import { AppAiChatModal } from "../../ai/components/AppAiChatModal";
import { AiHeaderButton } from "../../ai/components/AiHeaderButton";

interface DashboardData {
  totalBalance: number;
  safeToSpendBalance: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  recentTransactions: any[];
  safeToSpend: number;
  budgetHealth: number;
  daysUntilPayday?: number;
  paydayProgress?: number;
  nextPaydayDate?: string;
  insights?: string[];
  upcomingBills?: any[];
  partnerDebt?: {
    netOwedToMe: number;
    partnerName: string | null;
  };
}

export const DashboardScreen = ({ navigation }: { navigation: any }) => {
  const { colors, spacing, isDarkMode } = useAppTheme();
  const [data, setData] = useState<DashboardData | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedInsight, setSelectedInsight] = useState<string | null>(null);
  const [isChatVisible, setIsChatVisible] = useState(false);

  const user = useAuthStore((state) => state.user);
  const { toggleTheme: globalToggleTheme } = useThemeStore();
  const refreshVersion = useFinanceRefreshStore((state) => state.refreshVersion);

  const fetchDashboardData = useCallback(async () => {
    try {
      const showAiInsights = useSettingsStore.getState().showAiInsights;
      const result = await DashboardService.getSummary({
        showAiInsights: showAiInsights ? "true" : "false",
      });
      setData(result);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    }
  }, []);

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboardData();
    setRefreshing(false);
  };

  useFocusEffect(
    useCallback(() => {
      fetchDashboardData();
    }, [fetchDashboardData]),
  );

  useEffect(() => {
    if (refreshVersion > 0) {
      fetchDashboardData();
    }
  }, [refreshVersion, fetchDashboardData]);

  if (!data) {
    return (
      <View
        style={[
          styles.loadingContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <ActivityIndicator size="large" color={colors.primary} />
        <AppText
          variant="body"
          color="textSecondary"
          style={{ marginTop: spacing.sm }}
        >
          Connecting to secure vault...
        </AppText>
      </View>
    );
  }

  const userName = user?.email?.split("@")[0] || "Member";
  const capitalizedName = userName.charAt(0).toUpperCase() + userName.slice(1);

  const shortName = `${userName.charAt(0).toUpperCase()}${userName.slice(1)}`.length > 5
    ? `${userName.charAt(0).toUpperCase()}${userName.slice(1)}`.slice(0, 5) + '...'
    : `${userName.charAt(0).toUpperCase()}${userName.slice(1)}`;

  // Safe to Spend Health Logic
  const safeToSpendVal = data.safeToSpend ?? 0;
  let safeToSpendStatus: "success" | "warning" | "danger" = "success";
  let safeToSpendStatusLabel = "Healthy";
  if (safeToSpendVal <= 0) {
    safeToSpendStatus = "danger";
    safeToSpendStatusLabel = "Risk";
  } else if (safeToSpendVal < 200) {
    safeToSpendStatus = "warning";
    safeToSpendStatusLabel = "Watch";
  }

  // Budget Health Description Logic
  const budgetScore = data.budgetHealth ?? 100;
  let budgetScoreText =
    "You are sticking to your monthly category limits perfectly!";
  if (budgetScore < 50) {
    budgetScoreText =
      "Budget overspending risk. Review your category limits soon.";
  } else if (budgetScore < 80) {
    budgetScoreText =
      "You are doing okay, but some categories are near their limits.";
  }

  return (
    <AppScreen
      scrollable={true}
      refreshing={refreshing}
      onRefresh={onRefresh}
      withSafeArea={true}
      containerStyle={{ backgroundColor: colors.background }}
    >
      {/* Elegant Header Row */}
      <View style={[styles.header, { padding: spacing.md }]}>
        <View>
          <AppText variant="screenTitle" weight="bold">
            Hello, {shortName}
          </AppText>
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: 2 }}
          >
            {new Date().toLocaleDateString(undefined, {
              weekday: "long",
              month: "long",
              day: "numeric",
            })}
          </AppText>
        </View>
        <View style={styles.headerActions}>
          <AiHeaderButton />
          <AppIconButton
            icon={
              isDarkMode ? (
                <Sun color={colors.primary} size={20} />
              ) : (
                <Moon color={colors.primary} size={20} />
              )
            }
            onPress={globalToggleTheme}
          />
          <AppIconButton
            icon={<Settings color={colors.primary} size={20} />}
            onPress={() => navigation.navigate("Settings")}
          />
        </View>
      </View>

      <View style={{ paddingHorizontal: spacing.md }}>
        {/* Safe to Spend HERO Card */}
        <AppCard
          variant="elevated"
          accentBorder={safeToSpendStatus}
          style={styles.heroCard}
        >
          <View style={styles.heroHeader}>
            <AppText
              variant="caption"
              weight="bold"
              color="primary"
              style={{ textTransform: "uppercase", letterSpacing: 1 }}
            >
              Safe To Spend
            </AppText>
            <AppBadge
              label={safeToSpendStatusLabel}
              variant={safeToSpendStatus}
            />
          </View>

          <AmountText
            value={safeToSpendVal}
            variant="display"
            weight="bold"
            showSign={true}
            style={{ marginVertical: spacing.xs }}
          />

          <AppText
            variant="caption"
            color="textSecondary"
            style={{ lineHeight: 18 }}
          >
            Actual disposable cash flow left after factoring in upcoming bills,
            category budgets, and savings goals.
          </AppText>

          {/* Payday Progress Bar */}
          {data.daysUntilPayday !== undefined && (
            <View style={{ marginTop: spacing.sm }}>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginBottom: 4,
                }}
              >
                <AppText variant="caption" color="textSecondary">
                  Payday countdown
                </AppText>
                <AppText variant="caption" weight="semibold" color="primary">
                  {data.daysUntilPayday}{" "}
                  {data.daysUntilPayday === 1 ? "day" : "days"} left
                </AppText>
              </View>
              <AppProgressBar
                progress={data.paydayProgress ?? 0}
                color={colors.primary}
                height={6}
              />
            </View>
          )}
        </AppCard>

        {/* Partner Debt Card */}
        {data.partnerDebt && data.partnerDebt.partnerName && (
          <AppCard
            variant="elevated"
            accentBorder={
              data.partnerDebt.netOwedToMe > 0
                ? "success"
                : data.partnerDebt.netOwedToMe < 0
                  ? "warning"
                  : "none"
            }
            style={{ marginVertical: spacing.sm }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <View style={{ flex: 1, paddingRight: spacing.sm }}>
                <AppText
                  variant="caption"
                  weight="bold"
                  color="textSecondary"
                  style={{ textTransform: "uppercase", letterSpacing: 0.5 }}
                >
                  Couple Ledger 🤝
                </AppText>
                <AppText variant="body" weight="medium" style={{ marginTop: 4 }}>
                  {data.partnerDebt.netOwedToMe > 0
                    ? `${data.partnerDebt.partnerName} owes you`
                    : data.partnerDebt.netOwedToMe < 0
                      ? `You owe ${data.partnerDebt.partnerName}`
                      : "You and your partner are all settled up!"}
                </AppText>
              </View>
              {data.partnerDebt.netOwedToMe !== 0 && (
                <AmountText
                  value={Math.abs(data.partnerDebt.netOwedToMe)}
                  variant="sectionTitle"
                  weight="bold"
                  type={
                    data.partnerDebt.netOwedToMe > 0 ? "positive" : "negative"
                  }
                />
              )}
            </View>
          </AppCard>
        )}

        {/* Grid stats cards: Balances, Income, Expenses */}
        <View style={[styles.statsGrid, { marginVertical: spacing.sm }]}>
          <StatCard label="Total Balance" value={data.totalBalance} />
        </View>

        <View style={[styles.statsRow, { marginBottom: spacing.md }]}>
          <StatCard label="Income" value={data.monthlyIncome} type="income" />
          <StatCard
            label="Expenses"
            value={data.monthlyExpenses}
            type="expense"
          />
        </View>

        {/* Upcoming Bills Section */}
        {data.upcomingBills && data.upcomingBills.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <AppText variant="sectionTitle" weight="bold">
                Upcoming Bills 📅
              </AppText>
              <AppText variant="caption" color="textSecondary">
                Next 3 recurring items
              </AppText>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.billsCarousel}
            >
              {data.upcomingBills.slice(0, 3).map((bill) => {
                const billDueDate = new Date(bill.dueDate);
                const diffTime = billDueDate.getTime() - new Date().getTime();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

                let badgeVal = "Upcoming";
                let badgeVar: "success" | "warning" | "danger" | "neutral" =
                  "neutral";
                if (diffDays <= 3) {
                  badgeVal = "Due Soon";
                  badgeVar = "danger";
                } else if (diffDays <= 7) {
                  badgeVal = "Due Week";
                  badgeVar = "warning";
                }

                return (
                  <AppCard
                    key={bill.id}
                    variant="default"
                    style={styles.billCard}
                  >
                    <View style={{ flex: 1, justifyContent: "space-between" }}>
                      <View>
                        <AppText
                          variant="cardTitle"
                          weight="bold"
                          numberOfLines={1}
                        >
                          {bill.name}
                        </AppText>
                        <AppText
                          variant="caption"
                          color="textSecondary"
                          style={{ marginTop: 2 }}
                        >
                          {billDueDate.toLocaleDateString(undefined, {
                            month: "short",
                            day: "numeric",
                          })}
                        </AppText>
                      </View>
                      <View
                        style={{
                          marginTop: spacing.md,
                          alignItems: "flex-start",
                        }}
                      >
                        <AmountText
                          value={bill.amount}
                          type="expense"
                          variant="cardTitle"
                          weight="bold"
                        />
                        <AppBadge
                          label={badgeVal}
                          variant={badgeVar}
                          style={{ marginTop: spacing.xs }}
                        />
                      </View>
                    </View>
                  </AppCard>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Budget Health Card */}
        <View style={styles.section}>
          <AppCard variant="elevated" style={styles.healthCard}>
            <View style={styles.healthHeader}>
              <View style={styles.healthTitleContainer}>
                <Award size={18} color={colors.primary} />
                <AppText
                  variant="cardTitle"
                  weight="bold"
                  style={{ marginLeft: spacing.xs }}
                >
                  Budget Health Score
                </AppText>
              </View>
              <AppText variant="sectionTitle" weight="bold" color="primary">
                {budgetScore}/100
              </AppText>
            </View>
            <AppProgressBar
              progress={budgetScore / 100}
              autoColor
              style={{ marginVertical: spacing.sm }}
            />
            <AppText
              variant="caption"
              color="textSecondary"
              style={{ lineHeight: 18 }}
            >
              {budgetScoreText}
            </AppText>
          </AppCard>
        </View>

        {/* Insights List */}
        {data.insights && data.insights.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <AppText variant="sectionTitle" weight="bold">
                Smart Insights 💡
              </AppText>
            </View>
            {data.insights.slice(0, 3).map((insight, idx) => (
              <TouchableOpacity
                key={idx}
                activeOpacity={0.8}
                onPress={() => {
                  setSelectedInsight(insight);
                  setIsChatVisible(true);
                }}
              >
                <AppCard variant="muted" style={styles.insightCard}>
                  <View style={styles.insightRow}>
                    <Sparkles
                      size={16}
                      color={colors.accent}
                      style={{ marginRight: spacing.sm }}
                    />
                    <AppText
                      variant="body"
                      weight="medium"
                      style={{ flex: 1, lineHeight: 20 }}
                    >
                      {insight}
                    </AppText>
                  </View>
                </AppCard>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Recent Transactions List */}
        <View style={[styles.section, { marginBottom: spacing.xl }]}>
          <View style={styles.sectionHeaderWithLink}>
            <AppText variant="sectionTitle" weight="bold">
              Recent Transactions
            </AppText>
            <TouchableOpacity
              style={styles.seeAllBtn}
              onPress={() => navigation.navigate("Transactions")}
            >
              <AppText variant="caption" weight="semibold" color="primary">
                See All
              </AppText>
              <ChevronRight size={14} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {data.recentTransactions.length > 0 ? (
            data.recentTransactions.slice(0, 5).map((tx) => (
              <ListRow
                key={tx.id}
                title={tx.note || tx.categories?.name || "Transaction"}
                subtitle={`${new Date(tx.date).toLocaleDateString()} • ${tx.accounts?.name || "Account"}`}
                leftIcon={
                  <View
                    style={[
                      styles.iconDot,
                      {
                        backgroundColor:
                          tx.type === "income" ? "#E6FBF4" : "#FEE2E2",
                      },
                    ]}
                  >
                    <TrendingUp
                      size={16}
                      color={
                        tx.type === "income" ? colors.success : colors.danger
                      }
                      style={{
                        transform: [
                          { rotate: tx.type === "income" ? "0deg" : "180deg" },
                        ],
                      }}
                    />
                  </View>
                }
                rightElement={
                  <AmountText value={tx.amount} type={tx.type} weight="bold" />
                }
                onPress={() => navigation.navigate("Transactions")}
              />
            ))
          ) : (
            <EmptyState
              title="No transactions yet"
              description="Add transactions on the ledger tab to populate your secure dashboard."
            />
          )}
        </View>
      </View>

      <AppAiChatModal
        visible={isChatVisible}
        onClose={() => {
          setIsChatVisible(false);
          setSelectedInsight(null);
        }}
        initialPrompt={selectedInsight || undefined}
      />
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottomWidth: 1,
    borderBottomColor: "transparent",
  },
  headerActions: {
    flexDirection: "row",
    gap: 12,
  },
  heroCard: {
    marginVertical: 6,
  },
  heroHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statsGrid: {
    flexDirection: "row",
    width: "100%",
  },
  statsRow: {
    flexDirection: "row",
    width: "100%",
  },
  section: {
    marginTop: 18,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sectionHeaderWithLink: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  seeAllBtn: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
  },
  billsCarousel: {
    gap: 12,
    paddingVertical: 6,
  },
  billCard: {
    width: 155,
    height: 135,
    marginVertical: 0,
  },
  healthCard: {
    marginVertical: 0,
  },
  healthHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  healthTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  insightCard: {
    marginVertical: 4,
  },
  insightRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
});
