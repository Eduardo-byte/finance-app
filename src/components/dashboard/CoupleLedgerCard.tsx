import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { Handshake, ArrowRightLeft } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { DashboardPartnerDebt } from "../../services/dashboard/dashboard";
import { formatGbp } from "../../utils/formatters";

interface CoupleLedgerCardProps {
  partnerDebt?: DashboardPartnerDebt;
  canSettle: boolean;
  onPressSettleUp: () => void;
}

export const CoupleLedgerCard = ({
  partnerDebt,
  canSettle,
  onPressSettleUp,
}: CoupleLedgerCardProps) => {
  const { colors, spacing, radius } = useAppTheme();

  if (!partnerDebt || !partnerDebt.partnerName) {
    return null;
  }

  const netOwedToMe = partnerDebt.netOwedToMe ?? 0;
  const partnerName = partnerDebt.partnerName;
  const isSettled = Math.abs(netOwedToMe) < 0.005;

  const accentBorder =
    netOwedToMe > 0 ? "success" : netOwedToMe < 0 ? "warning" : "primary";

  const statusText =
    netOwedToMe > 0
      ? `${partnerName} owes you`
      : netOwedToMe < 0
        ? `You owe ${partnerName}`
        : `You and ${partnerName} are all settled up`;

  return (
    <AppCard
      variant="elevated"
      accentBorder={accentBorder}
      style={{ marginVertical: spacing.xs }}
    >
      <View style={styles.topRow}>
        <View style={styles.infoColumn}>
          <View style={styles.eyebrowRow}>
            <Handshake size={15} color={colors.primary} />
            <AppText
              variant="label"
              weight="bold"
              color="textSecondary"
              style={styles.eyebrowText}
            >
              Couple Ledger
            </AppText>
          </View>
          <AppText variant="body" weight="semibold" style={{ marginTop: 4 }}>
            {statusText}
          </AppText>
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: 2 }}
          >
            From reimbursable shared splits and settlements
          </AppText>
        </View>

        {!isSettled && (
          <View style={styles.amountColumn}>
            <AppText
              variant="sectionTitle"
              weight="bold"
              color={netOwedToMe > 0 ? "success" : "danger"}
            >
              {formatGbp(Math.abs(netOwedToMe))}
            </AppText>
          </View>
        )}
      </View>

      {canSettle && (
        <View
          style={[
            styles.actionsRow,
            {
              marginTop: spacing.sm,
              paddingTop: spacing.sm,
              borderTopColor: colors.border,
            },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.settleButton,
              {
                backgroundColor: isSettled
                  ? colors.surfaceMuted
                  : colors.primary,
                borderRadius: radius.md,
              },
            ]}
            onPress={onPressSettleUp}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Settle up with partner"
          >
            <ArrowRightLeft
              size={15}
              color={isSettled ? colors.primary : "#FFFFFF"}
            />
            <AppText
              variant="caption"
              weight="semibold"
              color={isSettled ? "primary" : "white"}
              style={{ marginLeft: 6 }}
            >
              {isSettled ? "Record a Settlement" : "Settle Up"}
            </AppText>
          </TouchableOpacity>
        </View>
      )}
    </AppCard>
  );
};

const styles = StyleSheet.create({
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  infoColumn: {
    flex: 1,
  },
  eyebrowRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  eyebrowText: {
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  amountColumn: {
    alignItems: "flex-end",
  },
  actionsRow: {
    borderTopWidth: 1,
    flexDirection: "row",
    justifyContent: "flex-end",
  },
  settleButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
});
