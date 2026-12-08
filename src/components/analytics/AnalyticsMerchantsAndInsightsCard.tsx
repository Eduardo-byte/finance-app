import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  Store,
} from "lucide-react-native";
import {
  AnalyticsInsight,
  AnalyticsTopMerchantItem,
} from "../../services/analytics/analytics";
import {
  formatMerchantCountLabel,
  formatPercentShare,
  getInsightSeverityMeta,
} from "../../utils/analyticsFormatting";
import { formatGbp } from "../../utils/formatters";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";

interface AnalyticsMerchantsAndInsightsCardProps {
  topMerchants: AnalyticsTopMerchantItem[];
  insights: AnalyticsInsight[];
}

const DEFAULT_MERCHANT_LIMIT = 5;

export const AnalyticsMerchantsAndInsightsCard = ({
  topMerchants,
  insights,
}: AnalyticsMerchantsAndInsightsCardProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const [showAllMerchants, setShowAllMerchants] = useState(false);

  const visibleMerchants = showAllMerchants
    ? topMerchants
    : topMerchants.slice(0, DEFAULT_MERCHANT_LIMIT);

  const renderSeverityIcon = (severity: AnalyticsInsight["severity"]) => {
    if (severity === "action_needed") {
      return <AlertTriangle size={16} color={colors.danger} />;
    }
    if (severity === "notice") {
      return <AlertCircle size={16} color={colors.warning} />;
    }
    return <Info size={16} color={colors.primary} />;
  };

  return (
    <View style={{ gap: spacing.sm }}>
      <AppCard variant="elevated" style={styles.card}>
        <View style={styles.headerRow}>
          <Store size={17} color={colors.primary} />
          <AppText
            variant="cardTitle"
            weight="bold"
            style={{ marginLeft: spacing.xs + 2 }}
          >
            Top Merchants
          </AppText>
        </View>

        {visibleMerchants.length > 0 ? (
          <View>
            {visibleMerchants.map((merchantItem, index) => (
              <View
                key={`${merchantItem.merchant}-${merchantItem.primaryCategory}`}
                style={[
                  styles.merchantRow,
                  { borderBottomColor: colors.border },
                ]}
              >
                <View
                  style={[
                    styles.rankBadge,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderRadius: radius.full,
                    },
                  ]}
                >
                  <AppText variant="label" weight="bold" color="textSecondary">
                    {index + 1}
                  </AppText>
                </View>

                <View style={{ flex: 1, marginHorizontal: spacing.sm }}>
                  <AppText
                    variant="caption"
                    weight="semibold"
                    color="textPrimary"
                    numberOfLines={1}
                  >
                    {merchantItem.merchant}
                  </AppText>
                  <AppText variant="label" color="textSecondary" numberOfLines={1}>
                    {merchantItem.primaryCategory} ·{" "}
                    {formatMerchantCountLabel(merchantItem.transactionCount)}
                  </AppText>
                </View>

                <View style={{ alignItems: "flex-end" }}>
                  <AppText variant="caption" weight="bold" color="textPrimary">
                    {formatGbp(merchantItem.total)}
                  </AppText>
                  <AppText variant="label" color="textSecondary">
                    {formatPercentShare(merchantItem.sharePercent)}
                  </AppText>
                </View>
              </View>
            ))}

            {topMerchants.length > DEFAULT_MERCHANT_LIMIT && (
              <TouchableOpacity
                onPress={() => setShowAllMerchants((prev) => !prev)}
                style={styles.expandButton}
                activeOpacity={0.75}
              >
                <AppText variant="caption" weight="semibold" color="primary">
                  {showAllMerchants
                    ? "Show top 5"
                    : `Show all ${topMerchants.length} merchants`}
                </AppText>
              </TouchableOpacity>
            )}
          </View>
        ) : (
          <AppText variant="caption" color="textSecondary">
            No merchant spending recorded in this period yet.
          </AppText>
        )}
      </AppCard>

      <AppCard variant="elevated" style={styles.card}>
        <View style={styles.headerRow}>
          <Info size={17} color={colors.primary} />
          <View style={{ flex: 1, marginLeft: spacing.xs + 2 }}>
            <AppText variant="cardTitle" weight="bold">
              Factual Insights & Patterns
            </AppText>
            <AppText variant="label" color="textSecondary">
              Clear observations from your spending, accounts, and debts
            </AppText>
          </View>
        </View>

        {insights.length > 0 ? (
          <View style={{ gap: spacing.sm }}>
            {insights.map((insight) => {
              const severityMeta = getInsightSeverityMeta(insight.severity);
              const toneColor = colors[severityMeta.tone];

              return (
                <View
                  key={insight.id}
                  style={[
                    styles.insightCard,
                    {
                      backgroundColor: `${toneColor}0E`,
                      borderColor: `${toneColor}40`,
                      borderRadius: radius.md,
                    },
                  ]}
                >
                  <View style={styles.insightTopRow}>
                    <View style={styles.insightTitleWrap}>
                      {renderSeverityIcon(insight.severity)}
                      <AppText
                        variant="caption"
                        weight="bold"
                        color="textPrimary"
                        style={{ flex: 1, marginLeft: spacing.xs + 2 }}
                      >
                        {insight.title}
                      </AppText>
                    </View>
                    <View
                      style={[
                        styles.severityBadge,
                        {
                          backgroundColor: `${toneColor}1E`,
                          borderRadius: radius.full,
                        },
                      ]}
                    >
                      <AppText
                        variant="label"
                        weight="bold"
                        color={severityMeta.tone}
                      >
                        {severityMeta.label}
                      </AppText>
                    </View>
                  </View>

                  <AppText
                    variant="caption"
                    color="textPrimary"
                    style={{ marginTop: 6 }}
                  >
                    {insight.summary}
                  </AppText>

                  <View
                    style={[
                      styles.explanationBox,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        borderRadius: radius.sm,
                      },
                    ]}
                  >
                    <AppText
                      variant="label"
                      weight="semibold"
                      color="textSecondary"
                    >
                      Why you are seeing this
                    </AppText>
                    <AppText
                      variant="label"
                      color="textSecondary"
                      style={{ marginTop: 2 }}
                    >
                      {insight.explanation}
                    </AppText>
                  </View>
                </View>
              );
            })}
          </View>
        ) : (
          <View
            style={[
              styles.calmStateBox,
              {
                backgroundColor: colors.surfaceMuted,
                borderRadius: radius.md,
              },
            ]}
          >
            <CheckCircle2 size={18} color={colors.success} />
            <View style={{ flex: 1, marginLeft: spacing.sm }}>
              <AppText variant="caption" weight="semibold" color="textPrimary">
                No unusual patterns flagged for this period
              </AppText>
              <AppText
                variant="label"
                color="textSecondary"
                style={{ marginTop: 2 }}
              >
                Your balances, spending averages, and upcoming dates look steady
                for this view.
              </AppText>
            </View>
          </View>
        )}
      </AppCard>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 0,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  merchantRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rankBadge: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
  },
  expandButton: {
    minHeight: 44,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  insightCard: {
    padding: 12,
    borderWidth: 1,
  },
  insightTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 8,
  },
  insightTitleWrap: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  explanationBox: {
    marginTop: 8,
    padding: 8,
    borderWidth: StyleSheet.hairlineWidth,
  },
  calmStateBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    padding: 12,
  },
});
