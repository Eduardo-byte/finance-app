import React from "react";
import { View, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import {
  Calendar,
  ChevronRight,
  Sparkles,
  TrendingUp,
  TrendingDown,
  ArrowLeftRight,
  RotateCcw,
  Handshake,
} from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppBadge } from "../ui/AppBadge";
import { AmountText } from "../ui/AmountText";
import { ListRow } from "../ui/ListRow";
import { EmptyState } from "../ui/EmptyState";
import {
  DashboardRecentTransaction,
  DashboardUpcomingBill,
} from "../../services/dashboard/dashboard";
import {
  daysUntilUtcDate,
  formatGbp,
  formatShortDateUtc,
} from "../../utils/formatters";

interface DashboardActivitySectionProps {
  upcomingBills: DashboardUpcomingBill[];
  insights: string[];
  recentTransactions: DashboardRecentTransaction[];
  onSelectInsight: (insight: string) => void;
  onPressTransactions: () => void;
}

function getCategoryName(
  categories: DashboardRecentTransaction["categories"],
): string | null {
  if (!categories) return null;
  return Array.isArray(categories)
    ? categories[0]?.name || null
    : categories.name || null;
}

function getAccountName(
  accounts: DashboardRecentTransaction["accounts"],
): string {
  if (!accounts) return "Account";
  return Array.isArray(accounts)
    ? accounts[0]?.name || "Account"
    : accounts.name || "Account";
}

export const DashboardActivitySection = ({
  upcomingBills,
  insights,
  recentTransactions,
  onSelectInsight,
  onPressTransactions,
}: DashboardActivitySectionProps) => {
  const { colors, spacing, isDarkMode } = useAppTheme();

  const renderTransactionIcon = (type: DashboardRecentTransaction["type"]) => {
    if (type === "income") {
      return {
        bg: isDarkMode ? "#064E3B" : "#E6FBF4",
        icon: <TrendingUp size={16} color={colors.success} />,
        amountType: "income" as const,
      };
    }
    if (type === "refund") {
      return {
        bg: isDarkMode ? "#064E3B" : "#DCFCE7",
        icon: <RotateCcw size={16} color={colors.success} />,
        amountType: "positive" as const,
      };
    }
    if (type === "transfer") {
      return {
        bg: isDarkMode ? "#1E293B" : "#E2E8F0",
        icon: <ArrowLeftRight size={16} color={colors.textSecondary} />,
        amountType: "neutral" as const,
      };
    }
    if (type === "settlement") {
      return {
        bg: isDarkMode ? "#052E16" : "#E6FBF4",
        icon: <Handshake size={16} color={colors.primary} />,
        amountType: "neutral" as const,
      };
    }
    return {
      bg: isDarkMode ? "#7F1D1D" : "#FEE2E2",
      icon: <TrendingDown size={16} color={colors.danger} />,
      amountType: "expense" as const,
    };
  };

  return (
    <View>
      {/* Upcoming Bills */}
      {upcomingBills.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.titleRow}>
              <Calendar size={17} color={colors.primary} />
              <AppText
                variant="sectionTitle"
                weight="bold"
                style={{ marginLeft: 6 }}
              >
                Upcoming Bills
              </AppText>
            </View>
            <AppText variant="caption" color="textSecondary">
              Next {Math.min(upcomingBills.length, 3)} recurring
            </AppText>
          </View>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.billsCarousel}
          >
            {upcomingBills.slice(0, 3).map((bill) => {
              const diffDays = daysUntilUtcDate(bill.dueDate);
              let badgeLabel = "Upcoming";
              let badgeVariant: "warning" | "danger" | "neutral" = "neutral";
              if (diffDays !== null && diffDays <= 3) {
                badgeLabel = diffDays <= 0 ? "Due Today" : "Due Soon";
                badgeVariant = "danger";
              } else if (diffDays !== null && diffDays <= 7) {
                badgeLabel = "Due This Week";
                badgeVariant = "warning";
              }

              return (
                <AppCard
                  key={bill.id}
                  variant="default"
                  style={styles.billCard}
                >
                  <View style={styles.billCardInner}>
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
                        {formatShortDateUtc(bill.dueDate) || "Scheduled"}
                      </AppText>
                    </View>
                    <View style={{ marginTop: spacing.md }}>
                      <AppText
                        variant="cardTitle"
                        weight="bold"
                        color="danger"
                      >
                        {formatGbp(bill.amount)}
                      </AppText>
                      <AppBadge
                        label={badgeLabel}
                        variant={badgeVariant}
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

      {/* Smart Insights */}
      {insights.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <View style={styles.titleRow}>
              <Sparkles size={17} color={colors.primary} />
              <AppText
                variant="sectionTitle"
                weight="bold"
                style={{ marginLeft: 6 }}
              >
                Smart Insights
              </AppText>
            </View>
            <AppText variant="caption" color="textSecondary">
              Tap to ask AI
            </AppText>
          </View>

          {insights.slice(0, 3).map((insight, idx) => (
            <TouchableOpacity
              key={`${idx}-${insight.slice(0, 24)}`}
              activeOpacity={0.8}
              onPress={() => onSelectInsight(insight)}
            >
              <AppCard variant="muted" style={styles.insightCard}>
                <View style={styles.insightRow}>
                  <Sparkles
                    size={16}
                    color={colors.accent}
                    style={{ marginRight: spacing.sm, marginTop: 2 }}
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

      {/* Recent Transactions */}
      <View style={[styles.section, { marginBottom: spacing.xl }]}>
        <View style={styles.sectionHeader}>
          <AppText variant="sectionTitle" weight="bold">
            Recent Transactions
          </AppText>
          <TouchableOpacity
            style={styles.seeAllButton}
            onPress={onPressTransactions}
            activeOpacity={0.7}
          >
            <AppText variant="caption" weight="semibold" color="primary">
              See All
            </AppText>
            <ChevronRight size={14} color={colors.primary} />
          </TouchableOpacity>
        </View>

        {recentTransactions.length > 0 ? (
          recentTransactions.slice(0, 5).map((transaction) => {
            const visual = renderTransactionIcon(transaction.type);
            const title =
              transaction.note ||
              getCategoryName(transaction.categories) ||
              "Transaction";
            const dateText = formatShortDateUtc(transaction.date) || "Recent";
            const accountText = getAccountName(transaction.accounts);

            return (
              <ListRow
                key={transaction.id}
                title={title}
                subtitle={`${dateText} • ${accountText}`}
                leftIcon={
                  <View
                    style={[styles.iconDot, { backgroundColor: visual.bg }]}
                  >
                    {visual.icon}
                  </View>
                }
                rightElement={
                  <AmountText
                    value={transaction.amount}
                    type={visual.amountType}
                    showSign={
                      transaction.type !== "transfer" &&
                      transaction.type !== "settlement"
                    }
                    weight="bold"
                  />
                }
                onPress={onPressTransactions}
              />
            );
          })
        ) : (
          <EmptyState
            title="No transactions yet"
            description="Add a transaction in the ledger to populate your dashboard."
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  section: {
    marginTop: 18,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  seeAllButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 4,
  },
  billsCarousel: {
    gap: 12,
    paddingVertical: 4,
  },
  billCard: {
    width: 162,
    minHeight: 132,
    marginVertical: 0,
  },
  billCardInner: {
    flex: 1,
    justifyContent: "space-between",
  },
  insightCard: {
    marginVertical: 4,
  },
  insightRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  iconDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
});
