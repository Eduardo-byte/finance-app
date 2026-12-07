import React from "react";
import { View, StyleSheet } from "react-native";
import { CheckCircle2 } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { AppBadge } from "../../components/ui/AppBadge";
import { AiConfirmedActionReceipt } from "../types/ai";

interface ActionReceiptCardProps {
  receipt: AiConfirmedActionReceipt;
}

export const ActionReceiptCard = ({ receipt }: ActionReceiptCardProps) => {
  const { colors, spacing } = useAppTheme();
  const domainLabel = (receipt.domain || "saved").replace(/_/g, " ");

  return (
    <AppCard
      variant="elevated"
      style={[
        styles.card,
        {
          borderColor: colors.success,
          backgroundColor: colors.surface,
        },
      ]}
    >
      <View style={styles.header}>
        <CheckCircle2 size={15} color={colors.success} />
        <AppText
          variant="caption"
          weight="bold"
          color="success"
          style={[styles.headerTitle, { marginLeft: spacing.xs }]}
        >
          Action Confirmed
        </AppText>
      </View>

      <AppText variant="body" weight="semibold" style={styles.summary}>
        {receipt.summary || "Your change has been saved."}
      </AppText>

      <View style={[styles.footer, { borderTopColor: colors.border }]}>
        <AppBadge label={domainLabel} variant="neutral" />
        <AppBadge label="Saved" variant="success" />
      </View>
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    borderLeftWidth: 4,
    padding: 12,
    marginTop: 8,
    minWidth: 220,
    width: "100%",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  headerTitle: {
    textTransform: "uppercase",
  },
  summary: {
    lineHeight: 20,
    marginBottom: 8,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    paddingTop: 6,
  },
});
