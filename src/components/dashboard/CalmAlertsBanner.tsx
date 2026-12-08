import React, { useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { AlertTriangle, Bell, Info, X } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppBadge } from "../ui/AppBadge";
import {
  FinancialAlert,
  FinancialAlertSeverity,
} from "../../services/alerts/alerts";
import { formatShortDateUtc } from "../../utils/formatters";

interface CalmAlertsBannerProps {
  alerts: FinancialAlert[];
  dismissingIds: Record<string, boolean>;
  onDismiss: (alertId: string) => void;
}

const DEFAULT_VISIBLE_COUNT = 3;

export const CalmAlertsBanner = ({
  alerts,
  dismissingIds,
  onDismiss,
}: CalmAlertsBannerProps) => {
  const { colors, spacing } = useAppTheme();
  const [expanded, setExpanded] = useState(false);

  if (alerts.length === 0) {
    return null;
  }

  const visibleAlerts = expanded
    ? alerts
    : alerts.slice(0, DEFAULT_VISIBLE_COUNT);
  const hiddenCount = alerts.length - DEFAULT_VISIBLE_COUNT;

  const getSeverityStyle = (severity: FinancialAlertSeverity) => {
    if (severity === "action_needed") {
      return {
        border: "danger" as const,
        iconColor: colors.danger,
        badgeLabel: "Action needed",
        badgeVariant: "danger" as const,
        Icon: AlertTriangle,
      };
    }
    if (severity === "notice") {
      return {
        border: "warning" as const,
        iconColor: colors.warning,
        badgeLabel: "Notice",
        badgeVariant: "warning" as const,
        Icon: Bell,
      };
    }
    return {
      border: "primary" as const,
      iconColor: colors.primary,
      badgeLabel: "Info",
      badgeVariant: "primary" as const,
      Icon: Info,
    };
  };

  return (
    <View style={[styles.container, { marginTop: spacing.sm }]}>
      <View style={styles.sectionHeader}>
        <AppText variant="sectionTitle" weight="bold">
          Calm Notices
        </AppText>
        <AppBadge
          label={`${alerts.length} active`}
          variant={
            alerts.some((item) => item.severity === "action_needed")
              ? "danger"
              : "neutral"
          }
        />
      </View>

      {visibleAlerts.map((alert) => {
        const config = getSeverityStyle(alert.severity);
        const SeverityIcon = config.Icon;
        const isDismissing = Boolean(dismissingIds[alert.id]);
        const formattedDate = formatShortDateUtc(alert.trigger_date);

        return (
          <AppCard
            key={alert.id}
            variant="elevated"
            accentBorder={config.border}
            style={styles.alertCard}
          >
            <View style={styles.alertRow}>
              <View style={styles.iconColumn}>
                <SeverityIcon size={18} color={config.iconColor} />
              </View>
              <View style={styles.contentColumn}>
                <View style={styles.titleRow}>
                  <AppText
                    variant="cardTitle"
                    weight="bold"
                    style={styles.alertTitle}
                  >
                    {alert.title}
                  </AppText>
                  <TouchableOpacity
                    onPress={() => onDismiss(alert.id)}
                    disabled={isDismissing}
                    activeOpacity={0.7}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel={`Dismiss notice ${alert.title}`}
                    style={styles.dismissButton}
                  >
                    {isDismissing ? (
                      <ActivityIndicator
                        size="small"
                        color={colors.textSecondary}
                      />
                    ) : (
                      <X size={16} color={colors.textSecondary} />
                    )}
                  </TouchableOpacity>
                </View>

                <AppText
                  variant="caption"
                  color="textSecondary"
                  style={{ marginTop: 4, lineHeight: 18 }}
                >
                  {alert.message}
                </AppText>

                {formattedDate ? (
                  <AppText
                    variant="label"
                    color="textSecondary"
                    style={{ marginTop: 6 }}
                  >
                    Date: {formattedDate}
                  </AppText>
                ) : null}
              </View>
            </View>
          </AppCard>
        );
      })}

      {hiddenCount > 0 && (
        <TouchableOpacity
          style={styles.expandButton}
          onPress={() => setExpanded((prev) => !prev)}
          activeOpacity={0.7}
        >
          <AppText variant="caption" weight="semibold" color="primary">
            {expanded
              ? "Show fewer notices"
              : `Show all ${alerts.length} notices`}
          </AppText>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 6,
  },
  alertCard: {
    marginVertical: 4,
  },
  alertRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  iconColumn: {
    paddingTop: 2,
  },
  contentColumn: {
    flex: 1,
  },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  alertTitle: {
    flex: 1,
  },
  dismissButton: {
    padding: 2,
  },
  expandButton: {
    alignSelf: "center",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
});
