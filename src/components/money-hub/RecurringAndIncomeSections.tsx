import React from "react";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import {
  ArrowDownLeft,
  CheckCircle2,
  Pencil,
  Repeat,
  Trash2,
} from "lucide-react-native";
import type { IncomeSourceRecord } from "../../services/income/incomeSources";
import type { RecurringRecord } from "../../services/transactions/recurring";
import { formatGbp, formatShortDateUtc } from "../../utils/formatters";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppSectionHeader } from "../ui/AppSectionHeader";
import { AppText } from "../ui/AppText";
import { EmptyState } from "../ui/EmptyState";

interface RecurringBillsSectionProps {
  bills: RecurringRecord[];
  totalMonthlyBills: number;
  busyBillId: string | null;
  onAddBill: () => void;
  onEditBill: (bill: RecurringRecord) => void;
  onPayBill: (bill: RecurringRecord) => void;
  onDeleteBill: (bill: RecurringRecord) => void;
}

export const RecurringBillsSection = ({
  bills,
  totalMonthlyBills,
  busyBillId,
  onAddBill,
  onEditBill,
  onPayBill,
  onDeleteBill,
}: RecurringBillsSectionProps) => {
  const { colors, radius } = useAppTheme();

  return (
    <View>
      <AppSectionHeader
        title="Recurring Bills"
        actionTitle="+ Bill"
        onActionPress={onAddBill}
      />
      {bills.length > 0 ? (
        <>
          <AppCard variant="default" style={styles.statCard}>
            <AppText variant="caption" color="textSecondary">
              Estimated monthly commitment
            </AppText>
            <AppText variant="sectionTitle" weight="bold">
              {formatGbp(totalMonthlyBills)}/mo
            </AppText>
          </AppCard>
          {bills.map((bill) => (
            <AppCard key={bill.id} variant="default" style={styles.itemCard}>
              <View style={styles.rowBetween}>
                <View style={styles.rowLeft}>
                  <View
                    style={[
                      styles.iconBox,
                      {
                        backgroundColor: colors.primary + "15",
                        borderRadius: radius.md,
                      },
                    ]}
                  >
                    <Repeat size={16} color={colors.primary} />
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <AppText variant="body" weight="bold">
                      {bill.note || "Recurring Bill"}
                    </AppText>
                    <AppText
                      variant="caption"
                      color="textSecondary"
                      style={{ textTransform: "capitalize" }}
                    >
                      {bill.frequency} • Next{" "}
                      {formatShortDateUtc(bill.next_run_date)}
                    </AppText>
                  </View>
                </View>
                <AppText variant="body" weight="bold">
                  {formatGbp(bill.amount)}
                </AppText>
              </View>

              <View
                style={[styles.cardFooter, { borderTopColor: colors.border }]}
              >
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`Pay ${bill.note || "recurring bill"} now`}
                  disabled={busyBillId === bill.id}
                  onPress={() => onPayBill(bill)}
                  style={[
                    styles.payPill,
                    {
                      backgroundColor: colors.primary + "15",
                      borderRadius: radius.md,
                    },
                  ]}
                >
                  <CheckCircle2 size={15} color={colors.primary} />
                  <AppText
                    variant="caption"
                    weight="bold"
                    style={{ color: colors.primary, marginLeft: 6 }}
                  >
                    Pay Now
                  </AppText>
                </TouchableOpacity>
                <View style={styles.iconPair}>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Edit ${bill.note || "recurring bill"}`}
                    onPress={() => onEditBill(bill)}
                    style={styles.iconBtn}
                  >
                    <Pencil size={16} color={colors.textSecondary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityRole="button"
                    accessibilityLabel={`Delete ${bill.note || "recurring bill"}`}
                    onPress={() => onDeleteBill(bill)}
                    style={styles.iconBtn}
                  >
                    <Trash2 size={16} color={colors.danger} />
                  </TouchableOpacity>
                </View>
              </View>
            </AppCard>
          ))}
        </>
      ) : (
        <EmptyState
          title="No recurring bills yet"
          description="Track utilities, rent, broadband, and subscriptions so your calendar projects every payment automatically."
          buttonTitle="Add Recurring Bill"
          onButtonPress={onAddBill}
        />
      )}
    </View>
  );
};

interface IncomeSourcesSectionProps {
  incomeSources: IncomeSourceRecord[];
  onAddIncome: () => void;
  onEditIncome: (source: IncomeSourceRecord) => void;
}

export const IncomeSourcesSection = ({
  incomeSources,
  onAddIncome,
  onEditIncome,
}: IncomeSourcesSectionProps) => {
  const { colors, radius } = useAppTheme();

  return (
    <View>
      <AppSectionHeader
        title="Expected Income"
        actionTitle="+ Income"
        onActionPress={onAddIncome}
      />
      {incomeSources.length > 0 ? (
        incomeSources.map((src) => (
          <AppCard key={src.id} variant="default" style={styles.itemCard}>
            <View style={styles.rowBetween}>
              <View style={styles.rowLeft}>
                <View
                  style={[
                    styles.iconBox,
                    {
                      backgroundColor: colors.success + "15",
                      borderRadius: radius.md,
                    },
                  ]}
                >
                  <ArrowDownLeft size={16} color={colors.success} />
                </View>
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <AppText variant="body" weight="bold">
                    {src.name}
                  </AppText>
                  <AppText variant="caption" color="textSecondary">
                    Day {src.payday_day} ({src.frequency}) • Next{" "}
                    {formatShortDateUtc(src.next_expected_date)}
                  </AppText>
                  <View style={styles.tagRow}>
                    {src.is_primary ? (
                      <View
                        style={[
                          styles.tag,
                          {
                            backgroundColor: colors.primary + "16",
                            borderRadius: radius.sm,
                          },
                        ]}
                      >
                        <AppText
                          variant="caption"
                          weight="semibold"
                          style={{ color: colors.primary }}
                        >
                          Primary
                        </AppText>
                      </View>
                    ) : null}
                    {src.is_household_visible ? (
                      <View
                        style={[
                          styles.tag,
                          {
                            backgroundColor: colors.success + "16",
                            borderRadius: radius.sm,
                          },
                        ]}
                      >
                        <AppText
                          variant="caption"
                          weight="semibold"
                          style={{ color: colors.success }}
                        >
                          Household
                        </AppText>
                      </View>
                    ) : null}
                  </View>
                </View>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <AppText
                  variant="body"
                  weight="bold"
                  style={{ color: colors.success }}
                >
                  +{formatGbp(src.expected_amount)}
                </AppText>
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={`Edit ${src.name}`}
                  onPress={() => onEditIncome(src)}
                  style={styles.iconBtn}
                >
                  <Pencil size={15} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>
          </AppCard>
        ))
      ) : (
        <EmptyState
          title="No income sources added"
          description="Add your salary or regular income so your payday cycle and future cash projections stay accurate."
          buttonTitle="Add Income Source"
          onButtonPress={onAddIncome}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  statCard: { padding: 14, marginBottom: 12 },
  itemCard: { padding: 13, marginBottom: 10 },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    marginRight: 8,
  },
  iconBox: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  tagRow: { flexDirection: "row", gap: 6, marginTop: 4 },
  tag: { paddingHorizontal: 7, paddingVertical: 2 },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  payPill: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 38,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  iconPair: { flexDirection: "row", alignItems: "center", gap: 6 },
  iconBtn: {
    minWidth: 40,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});
