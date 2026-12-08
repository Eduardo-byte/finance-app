import React from "react";
import { View, StyleSheet } from "react-native";
import { Users } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppBadge } from "../ui/AppBadge";
import { JointTopUpResponse } from "../../services/household/household";
import { formatGbp } from "../../utils/formatters";

interface JointTopUpCardProps {
  jointTopUp: JointTopUpResponse | null;
}

export const JointTopUpCard = ({ jointTopUp }: JointTopUpCardProps) => {
  const { colors, spacing, radius } = useAppTheme();

  if (
    !jointTopUp ||
    !jointTopUp.hasPartner ||
    !jointTopUp.jointAccounts ||
    jointTopUp.jointAccounts.length === 0
  ) {
    return null;
  }

  const needsTopUp = jointTopUp.recommendedTotalTopUp > 0;
  const partnerLabel =
    jointTopUp.partnerContribution.name || jointTopUp.partnerName || "Partner";

  return (
    <AppCard
      variant="elevated"
      accentBorder={needsTopUp ? "warning" : "success"}
      style={{ marginVertical: spacing.xs }}
    >
      <View style={styles.headerRow}>
        <View style={styles.titleRow}>
          <Users size={16} color={colors.primary} />
          <AppText
            variant="label"
            weight="bold"
            color="textSecondary"
            style={styles.eyebrow}
          >
            Joint Account Top-Up
          </AppText>
        </View>
        <AppBadge
          label={
            needsTopUp
              ? `Top up ${formatGbp(jointTopUp.recommendedTotalTopUp)}`
              : jointTopUp.surplus > 0
                ? `Surplus ${formatGbp(jointTopUp.surplus)}`
                : "Covered"
          }
          variant={needsTopUp ? "warning" : "success"}
        />
      </View>

      <View style={[styles.summaryStrip, { marginTop: spacing.sm }]}>
        <View
          style={[
            styles.statPill,
            {
              backgroundColor: colors.surfaceMuted,
              borderRadius: radius.md,
              padding: spacing.sm,
            },
          ]}
        >
          <AppText variant="label" color="textSecondary">
            Joint Balance
          </AppText>
          <AppText
            variant="body"
            weight="bold"
            style={{ marginTop: 2 }}
            numberOfLines={1}
          >
            {formatGbp(jointTopUp.totalJointBalance)}
          </AppText>
        </View>

        <View
          style={[
            styles.statPill,
            {
              backgroundColor: colors.surfaceMuted,
              borderRadius: radius.md,
              padding: spacing.sm,
            },
          ]}
        >
          <AppText variant="label" color="textSecondary">
            Joint Bills/mo
          </AppText>
          <AppText
            variant="body"
            weight="bold"
            style={{ marginTop: 2 }}
            numberOfLines={1}
          >
            {formatGbp(jointTopUp.totalJointRecurringMonthly)}
          </AppText>
        </View>
      </View>

      {needsTopUp ? (
        <View
          style={[
            styles.splitRow,
            {
              marginTop: spacing.sm,
              paddingTop: spacing.sm,
              borderTopColor: colors.border,
            },
          ]}
        >
          <View style={styles.splitCol}>
            <AppText variant="caption" color="textSecondary">
              Your top-up ({jointTopUp.myContribution.percentage}%)
            </AppText>
            <AppText variant="cardTitle" weight="bold" color="primary">
              {formatGbp(jointTopUp.myContribution.recommendedTopUp)}
            </AppText>
          </View>
          <View style={styles.splitCol}>
            <AppText variant="caption" color="textSecondary" numberOfLines={1}>
              {partnerLabel} ({jointTopUp.partnerContribution.percentage}%)
            </AppText>
            <AppText variant="cardTitle" weight="bold">
              {formatGbp(jointTopUp.partnerContribution.recommendedTopUp)}
            </AppText>
          </View>
        </View>
      ) : (
        <AppText
          variant="caption"
          color="textSecondary"
          style={{ marginTop: spacing.sm, lineHeight: 18 }}
        >
          Your joint balance already covers this month&apos;s recurring joint
          commitments ({formatGbp(jointTopUp.totalJointRecurringMonthly)}).
        </AppText>
      )}
    </AppCard>
  );
};

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  eyebrow: {
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  summaryStrip: {
    flexDirection: "row",
    gap: 8,
  },
  statPill: {
    flex: 1,
  },
  splitRow: {
    flexDirection: "row",
    borderTopWidth: 1,
    gap: 12,
  },
  splitCol: {
    flex: 1,
  },
});
