import React, { useState } from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import {
  Plane,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Pencil,
} from "lucide-react-native";
import { useAppTheme } from "../../theme";
import {
  TemporaryBudgetAffordability,
  TemporaryBudgetPlan,
} from "../../services/budgets/temporaryBudgets";
import { formatGbp, formatShortDateUtc } from "../../utils/formatters";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppBadge } from "../ui/AppBadge";
import { AppSectionHeader } from "../ui/AppSectionHeader";
import { EmptyState } from "../ui/EmptyState";

interface HolidayPlansSectionProps {
  plans: TemporaryBudgetPlan[];
  affordabilityByPlanId: Record<string, TemporaryBudgetAffordability>;
  onCreatePlan: () => void;
  onEditPlan: (plan: TemporaryBudgetPlan) => void;
}

export const HolidayPlansSection = ({
  plans,
  affordabilityByPlanId,
  onCreatePlan,
  onEditPlan,
}: HolidayPlansSectionProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleBreakdown = (planId: string) => {
    setExpandedIds((prev) => ({ ...prev, [planId]: !prev[planId] }));
  };

  return (
    <View>
      <AppSectionHeader
        title="Holiday & Override Plans"
        actionTitle="+ Holiday Plan"
        onActionPress={onCreatePlan}
      />

      <AppCard
        variant="muted"
        accentBorder="primary"
        style={{ marginBottom: spacing.sm }}
      >
        <View style={styles.reassuranceRow}>
          <ShieldCheck size={16} color={colors.primary} style={{ marginTop: 2 }} />
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ flex: 1, marginLeft: 8, lineHeight: 18 }}
          >
            Plan unusual months (holidays, travel, airport parking, car rental,
            and bills still paid while away) without changing your standard
            monthly budgets.
          </AppText>
        </View>
      </AppCard>

      {plans.length > 0 ? (
        plans.map((plan) => {
          const affordability = affordabilityByPlanId[plan.id];
          const isExpanded = Boolean(expandedIds[plan.id]);
          const statusVariant =
            plan.status === "active"
              ? "success"
              : plan.status === "draft"
                ? "warning"
                : "neutral";

          const dateWindow = `${formatShortDateUtc(plan.cycle_start)} – ${formatShortDateUtc(plan.cycle_end)}`;

          return (
            <AppCard
              key={plan.id}
              variant="elevated"
              accentBorder={
                affordability
                  ? affordability.isAffordable
                    ? "success"
                    : "danger"
                  : "primary"
              }
              style={{ marginBottom: spacing.md }}
            >
              <View style={styles.planHeader}>
                <View style={{ flex: 1, paddingRight: spacing.sm }}>
                  <View style={styles.titleRow}>
                    <Plane size={16} color={colors.primary} />
                    <AppText
                      variant="cardTitle"
                      weight="bold"
                      style={{ marginLeft: 6, flex: 1 }}
                      numberOfLines={1}
                    >
                      {plan.name}
                    </AppText>
                  </View>
                  <AppText
                    variant="caption"
                    color="textSecondary"
                    style={{ marginTop: 3 }}
                  >
                    {dateWindow} • {plan.items?.length ?? 0} planned{" "}
                    {(plan.items?.length ?? 0) === 1 ? "item" : "items"}
                  </AppText>
                </View>

                <TouchableOpacity
                  onPress={() => onEditPlan(plan)}
                  style={[
                    styles.editButton,
                    {
                      backgroundColor: colors.surfaceMuted,
                      borderRadius: radius.md,
                    },
                  ]}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${plan.name}`}
                >
                  <Pencil size={14} color={colors.primary} />
                  <AppText
                    variant="caption"
                    weight="semibold"
                    color="primary"
                    style={{ marginLeft: 4 }}
                  >
                    Edit
                  </AppText>
                </TouchableOpacity>
              </View>

              <View style={[styles.badgeRow, { marginTop: spacing.xs }]}>
                <AppBadge
                  label={
                    plan.status.charAt(0).toUpperCase() + plan.status.slice(1)
                  }
                  variant={statusVariant}
                />
                {plan.is_shared ? (
                  <AppBadge label="Shared" variant="primary" />
                ) : (
                  <AppBadge label="Personal" variant="neutral" />
                )}
                {affordability ? (
                  <AppBadge
                    label={
                      affordability.isAffordable
                        ? "Affordable"
                        : "Over Holiday Limit"
                    }
                    variant={affordability.isAffordable ? "success" : "danger"}
                  />
                ) : null}
              </View>

              {affordability ? (
                <View style={{ marginTop: spacing.md }}>
                  <View style={styles.metricsGrid}>
                    <View
                      style={[
                        styles.metricTile,
                        {
                          backgroundColor: colors.surfaceMuted,
                          borderRadius: radius.md,
                          padding: spacing.sm,
                        },
                      ]}
                    >
                      <AppText variant="label" color="textSecondary">
                        Safe Holiday Budget
                      </AppText>
                      <AppText
                        variant="cardTitle"
                        weight="bold"
                        color={
                          affordability.availableHolidayBudget < 0
                            ? "danger"
                            : "primary"
                        }
                        style={{ marginTop: 2 }}
                      >
                        {formatGbp(affordability.availableHolidayBudget)}
                      </AppText>
                    </View>

                    <View
                      style={[
                        styles.metricTile,
                        {
                          backgroundColor: colors.surfaceMuted,
                          borderRadius: radius.md,
                          padding: spacing.sm,
                        },
                      ]}
                    >
                      <AppText variant="label" color="textSecondary">
                        Planned Holiday Spend
                      </AppText>
                      <AppText
                        variant="cardTitle"
                        weight="bold"
                        style={{ marginTop: 2 }}
                      >
                        {formatGbp(affordability.plannedHolidayExpenses)}
                      </AppText>
                    </View>

                    <View
                      style={[
                        styles.metricTile,
                        {
                          backgroundColor: colors.surfaceMuted,
                          borderRadius: radius.md,
                          padding: spacing.sm,
                        },
                      ]}
                    >
                      <AppText variant="label" color="textSecondary">
                        Headroom Left
                      </AppText>
                      <AppText
                        variant="cardTitle"
                        weight="bold"
                        color={
                          affordability.remainingHolidayHeadroom < 0
                            ? "danger"
                            : "success"
                        }
                        style={{ marginTop: 2 }}
                      >
                        {formatGbp(affordability.remainingHolidayHeadroom)}
                      </AppText>
                    </View>

                    <View
                      style={[
                        styles.metricTile,
                        {
                          backgroundColor: colors.surfaceMuted,
                          borderRadius: radius.md,
                          padding: spacing.sm,
                        },
                      ]}
                    >
                      <AppText variant="label" color="textSecondary">
                        Savings + Buffer Kept
                      </AppText>
                      <AppText
                        variant="cardTitle"
                        weight="bold"
                        style={{ marginTop: 2 }}
                      >
                        {formatGbp(
                          affordability.savingsContribution +
                            affordability.safetyBuffer,
                        )}
                      </AppText>
                    </View>
                  </View>

                  {affordability.breakdown?.length > 0 && (
                    <View
                      style={[
                        styles.breakdownContainer,
                        {
                          borderTopColor: colors.border,
                          marginTop: spacing.sm,
                          paddingTop: spacing.sm,
                        },
                      ]}
                    >
                      <TouchableOpacity
                        style={styles.breakdownToggle}
                        onPress={() => toggleBreakdown(plan.id)}
                        activeOpacity={0.75}
                      >
                        <AppText
                          variant="caption"
                          weight="semibold"
                          color="primary"
                        >
                          {isExpanded
                            ? "Hide affordability breakdown"
                            : "How this is calculated"}
                        </AppText>
                        {isExpanded ? (
                          <ChevronUp size={16} color={colors.primary} />
                        ) : (
                          <ChevronDown size={16} color={colors.primary} />
                        )}
                      </TouchableOpacity>

                      {isExpanded && (
                        <View style={{ marginTop: spacing.xs, gap: 6 }}>
                          {affordability.breakdown.map((line, index) => {
                            const isTotal = line.sign === "=";
                            const valueText =
                              line.sign === "-" && line.amount > 0
                                ? `-${formatGbp(line.amount)}`
                                : line.sign === "+" && line.amount > 0
                                  ? `+${formatGbp(line.amount)}`
                                  : formatGbp(line.amount);
                            return (
                              <View
                                key={`${plan.id}-${index}`}
                                style={[
                                  styles.breakdownRow,
                                  isTotal && {
                                    borderTopWidth: 1,
                                    borderTopColor: colors.border,
                                    paddingTop: 4,
                                  },
                                ]}
                              >
                                <AppText
                                  variant="caption"
                                  weight={isTotal ? "bold" : "regular"}
                                  color={
                                    isTotal ? "textPrimary" : "textSecondary"
                                  }
                                  style={{ flex: 1, paddingRight: 8 }}
                                >
                                  {line.label}
                                </AppText>
                                <AppText
                                  variant="caption"
                                  weight={isTotal ? "bold" : "semibold"}
                                  color={
                                    isTotal
                                      ? line.amount < 0
                                        ? "danger"
                                        : "primary"
                                      : "textPrimary"
                                  }
                                >
                                  {valueText}
                                </AppText>
                              </View>
                            );
                          })}
                        </View>
                      )}
                    </View>
                  )}
                </View>
              ) : null}
            </AppCard>
          );
        })
      ) : (
        <EmptyState
          title="No holiday or override plans yet"
          description="Create a temporary monthly budget plan for holidays or unusual months while keeping standard budgets untouched."
          buttonTitle="Create Holiday Plan"
          onButtonPress={onCreatePlan}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  reassuranceRow: {
    flexDirection: "row",
    alignItems: "flex-start",
  },
  planHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 10,
  },
  badgeRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  metricsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  metricTile: {
    width: "48%",
    flexGrow: 1,
  },
  breakdownContainer: {
    borderTopWidth: 1,
  },
  breakdownToggle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  breakdownRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
});
