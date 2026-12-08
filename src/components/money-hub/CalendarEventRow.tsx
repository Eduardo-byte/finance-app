import React from "react";
import { View, StyleSheet, TouchableOpacity, ActivityIndicator } from "react-native";
import {
  ArrowDownLeft,
  ArrowRightLeft,
  Calendar,
  Car,
  CheckCircle2,
  CreditCard,
  Flag,
  Landmark,
  Pencil,
  Plane,
  Repeat,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react-native";
import type {
  CalendarEventRecord,
  PlannedEventType,
} from "../../services/calendar/calendar";
import {
  EVENT_STATUS_LABELS,
  getEventTypeMeta,
  isEventActionableForPayment,
} from "../../utils/calendarMetrics";
import { formatGbp, formatShortDateUtc } from "../../utils/formatters";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";

interface CalendarEventRowProps {
  event: CalendarEventRecord;
  isBusy?: boolean;
  onReconcile: (event: CalendarEventRecord) => void;
  onEdit?: (event: CalendarEventRecord) => void;
  onDelete?: (event: CalendarEventRecord) => void;
}

function renderEventIcon(type: PlannedEventType, color: string) {
  switch (type) {
    case "income":
      return <ArrowDownLeft size={16} color={color} />;
    case "direct_debit":
    case "standing_order":
    case "bill":
      return <Repeat size={16} color={color} />;
    case "credit_card_payment":
      return <CreditCard size={16} color={color} />;
    case "loan_repayment":
      return <Landmark size={16} color={color} />;
    case "planned_shopping":
      return <ShoppingBag size={16} color={color} />;
    case "fuel":
      return <Car size={16} color={color} />;
    case "holiday":
      return <Plane size={16} color={color} />;
    case "savings_contribution":
      return <ArrowRightLeft size={16} color={color} />;
    case "promo_expiry":
      return <Flag size={16} color={color} />;
    case "loan_completion":
      return <Sparkles size={16} color={color} />;
    case "one_off":
    default:
      return <Calendar size={16} color={color} />;
  }
}

export const CalendarEventRow = ({
  event,
  isBusy = false,
  onReconcile,
  onEdit,
  onDelete,
}: CalendarEventRowProps) => {
  const { colors, radius } = useAppTheme();
  const typeMeta = getEventTypeMeta(event.event_type);
  const canPay =
    isEventActionableForPayment(event) &&
    (!event.isVirtual || Boolean(event.recurring_id));
  const isStoredEditable = !event.isVirtual;

  const isPaid = event.status === "paid";
  const isOverdue = event.status === "overdue";
  const isInflow = event.direction === "inflow";
  const isMilestone = event.direction === "milestone";

  const iconTint = isInflow
    ? colors.success
    : isOverdue
      ? colors.danger
      : isMilestone
        ? colors.warning
        : colors.primary;

  const statusColor = isPaid
    ? colors.success
    : isOverdue
      ? colors.danger
      : event.status === "due"
        ? colors.warning
        : colors.textSecondary;

  const statusBg = isPaid
    ? colors.success + "1A"
    : isOverdue
      ? colors.danger + "1A"
      : event.status === "due"
        ? colors.warning + "1A"
        : colors.surfaceMuted;

  const signedAmountText = isMilestone
    ? "Milestone"
    : isInflow
      ? `+${formatGbp(event.amount)}`
      : event.direction === "transfer"
        ? formatGbp(event.amount)
        : `-${formatGbp(event.amount)}`;

  return (
    <AppCard variant="default" style={styles.card}>
      <View style={styles.topRow}>
        <View
          style={[
            styles.iconCircle,
            { backgroundColor: iconTint + "18", borderRadius: radius.md },
          ]}
        >
          {renderEventIcon(event.event_type, iconTint)}
        </View>

        <View style={styles.infoCol}>
          <AppText variant="body" weight="bold" numberOfLines={2}>
            {event.title}
          </AppText>
          <View style={styles.badgeRow}>
            <View
              style={[
                styles.badge,
                { backgroundColor: colors.surfaceMuted, borderRadius: radius.sm },
              ]}
            >
              <AppText variant="caption" color="textSecondary">
                {typeMeta.shortLabel}
              </AppText>
            </View>
            <View
              style={[
                styles.badge,
                { backgroundColor: statusBg, borderRadius: radius.sm },
              ]}
            >
              <AppText
                variant="caption"
                weight="semibold"
                style={{ color: statusColor }}
              >
                {EVENT_STATUS_LABELS[event.status] || event.status}
              </AppText>
            </View>
            {event.scope === "private" ? (
              <View
                style={[
                  styles.badge,
                  { backgroundColor: colors.surfaceMuted, borderRadius: radius.sm },
                ]}
              >
                <AppText variant="caption" color="textSecondary">
                  Private
                </AppText>
              </View>
            ) : null}
          </View>
          <AppText variant="caption" color="textSecondary" style={{ marginTop: 3 }}>
            {formatShortDateUtc(event.due_date)}
            {event.account_name ? ` • ${event.account_name}` : ""}
            {event.isVirtual ? " • Scheduled" : ""}
          </AppText>
        </View>

        <View style={styles.amountCol}>
          <AppText
            variant="body"
            weight="bold"
            style={{
              color: isInflow
                ? colors.success
                : isMilestone
                  ? colors.warning
                  : colors.textPrimary,
            }}
          >
            {signedAmountText}
          </AppText>
        </View>
      </View>

      {(canPay || isStoredEditable) && (
        <View
          style={[styles.actionsRow, { borderTopColor: colors.border }]}
        >
          {canPay ? (
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={`Mark ${event.title} as paid`}
              disabled={isBusy}
              onPress={() => onReconcile(event)}
              style={[
                styles.actionPrimary,
                {
                  backgroundColor: colors.primary + "15",
                  borderRadius: radius.md,
                },
              ]}
            >
              {isBusy ? (
                <ActivityIndicator size="small" color={colors.primary} />
              ) : (
                <>
                  <CheckCircle2 size={15} color={colors.primary} />
                  <AppText
                    variant="caption"
                    weight="bold"
                    style={{ color: colors.primary, marginLeft: 6 }}
                  >
                    {event.isVirtual ? "Pay Now" : "Mark Paid"}
                  </AppText>
                </>
              )}
            </TouchableOpacity>
          ) : (
            <View />
          )}

          {isStoredEditable && (
            <View style={styles.iconActions}>
              {onEdit ? (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${event.title}`}
                  onPress={() => onEdit(event)}
                  style={styles.iconBtn}
                >
                  <Pencil size={16} color={colors.textSecondary} />
                </TouchableOpacity>
              ) : null}
              {onDelete ? (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`Delete ${event.title}`}
                  onPress={() => onDelete(event)}
                  style={styles.iconBtn}
                >
                  <Trash2 size={16} color={colors.danger} />
                </TouchableOpacity>
              ) : null}
            </View>
          )}
        </View>
      )}
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: { marginBottom: 10, padding: 13 },
  topRow: { flexDirection: "row", alignItems: "flex-start" },
  iconCircle: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  infoCol: { flex: 1, marginLeft: 10, marginRight: 8 },
  amountCol: { alignItems: "flex-end", justifyContent: "center" },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 5,
  },
  badge: { paddingHorizontal: 7, paddingVertical: 2 },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  actionPrimary: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 38,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  iconActions: { flexDirection: "row", alignItems: "center", gap: 6 },
  iconBtn: {
    minWidth: 40,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});
