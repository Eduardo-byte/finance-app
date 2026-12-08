import React, { useEffect, useRef, useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
import { Bell } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";
import { AlertPreferences, AlertsService } from "../../services/alerts/alerts";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";

const STANDARD_PROMO_THRESHOLDS = [90, 60, 30, 7] as const;

interface AlertPreferencesCardProps {
  preferences: AlertPreferences | null;
  onSaved: (updated: AlertPreferences) => void;
}

interface AlertSwitchRowProps {
  title: string;
  description: string;
  value: boolean;
  onValueChange: (next: boolean) => void;
}

const AlertSwitchRow = ({
  title,
  description,
  value,
  onValueChange,
}: AlertSwitchRowProps) => {
  const { colors, spacing } = useAppTheme();
  return (
    <View style={[styles.switchRow, { borderTopColor: colors.border }]}>
      <View style={{ flex: 1, paddingRight: spacing.md }}>
        <AppText variant="body" weight="medium">
          {title}
        </AppText>
        <AppText
          variant="label"
          color="textSecondary"
          style={{ marginTop: 2, lineHeight: 16 }}
        >
          {description}
        </AppText>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor="#ffffff"
      />
    </View>
  );
};

export const AlertPreferencesCard = ({
  preferences,
  onSaved,
}: AlertPreferencesCardProps) => {
  const { colors, spacing, radius } = useAppTheme();

  const [promoDays, setPromoDays] = useState<number[]>([90, 60, 30, 7]);
  const [billNoticeDays, setBillNoticeDays] = useState("7");
  const [lowBalanceThreshold, setLowBalanceThreshold] = useState("200");
  const [notifyOverdraftRisk, setNotifyOverdraftRisk] = useState(true);
  const [notifyLoanCompletion, setNotifyLoanCompletion] = useState(true);
  const [notifyMissedSavings, setNotifyMissedSavings] = useState(true);
  const [notifyAnnualExpenses, setNotifyAnnualExpenses] = useState(true);

  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isSavingRef = useRef(false);

  useEffect(() => {
    if (!preferences) return;
    setPromoDays(
      preferences.promo_expiry_notice_days?.length
        ? [...preferences.promo_expiry_notice_days].sort((a, b) => b - a)
        : [90, 60, 30, 7],
    );
    setBillNoticeDays(String(preferences.upcoming_bill_notice_days ?? 7));
    setLowBalanceThreshold(String(preferences.low_balance_threshold ?? 0));
    setNotifyOverdraftRisk(Boolean(preferences.notify_overdraft_risk));
    setNotifyLoanCompletion(Boolean(preferences.notify_loan_completion));
    setNotifyMissedSavings(Boolean(preferences.notify_missed_savings));
    setNotifyAnnualExpenses(Boolean(preferences.notify_annual_expenses));
  }, [preferences]);

  const togglePromoThreshold = (days: number) => {
    setErrorMessage(null);
    setPromoDays((prev) => {
      if (prev.includes(days)) {
        if (prev.length <= 1) {
          setErrorMessage(
            "Keep at least one 0% promo expiry reminder selected.",
          );
          return prev;
        }
        return prev.filter((item) => item !== days);
      }
      return [...prev, days].sort((a, b) => b - a);
    });
  };

  const handleSave = async () => {
    if (isSavingRef.current) return;

    const trimmedBills = billNoticeDays.trim();
    const parsedBillDays = Number(trimmedBills);
    if (
      !trimmedBills ||
      !Number.isInteger(parsedBillDays) ||
      parsedBillDays < 0 ||
      parsedBillDays > 60
    ) {
      setErrorMessage(
        "Upcoming bill notice days must be a whole number between 0 and 60.",
      );
      return;
    }

    const parsedLowBalance = Number(
      lowBalanceThreshold.trim().replace(/,/g, ""),
    );
    if (!Number.isFinite(parsedLowBalance) || parsedLowBalance < 0) {
      setErrorMessage("Low balance threshold must be £0 or higher.");
      return;
    }

    if (promoDays.length === 0) {
      setErrorMessage("Select at least one 0% promo expiry notice window.");
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);
    setErrorMessage(null);

    try {
      const updated = await AlertsService.updatePreferences({
        promo_expiry_notice_days: [...promoDays].sort((a, b) => b - a),
        upcoming_bill_notice_days: parsedBillDays,
        low_balance_threshold: Number(parsedLowBalance.toFixed(2)),
        notify_overdraft_risk: notifyOverdraftRisk,
        notify_loan_completion: notifyLoanCompletion,
        notify_missed_savings: notifyMissedSavings,
        notify_annual_expenses: notifyAnnualExpenses,
      });
      onSaved(updated);
      useFinanceRefreshStore.getState().triggerRefresh("alerts");
      Alert.alert(
        "Calm alert preferences saved",
        "Your dashboard notices now use your updated thresholds.",
      );
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't save your alert preferences. Please try again.";
      setErrorMessage(message);
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  };

  return (
    <AppCard variant="default" style={styles.card}>
      <View style={styles.headerRow}>
        <Bell size={18} color={colors.primary} />
        <AppText variant="cardTitle" weight="bold" style={{ marginLeft: 8 }}>
          Calm Alert Preferences
        </AppText>
      </View>

      <AppText
        variant="caption"
        color="textSecondary"
        style={{ marginTop: 4, marginBottom: spacing.sm, lineHeight: 18 }}
      >
        Choose how early you want calm, factual heads-up notices for 0% promo
        deadlines, bills, and low balances.
      </AppText>

      {/* 90 / 60 / 30 / 7 Day Promo Expiry Notice Selector */}
      <AppText
        variant="label"
        weight="semibold"
        color="textSecondary"
        style={{ marginBottom: 6 }}
      >
        0% Promo Expiry Notice Windows
      </AppText>
      <View style={styles.chipRow}>
        {STANDARD_PROMO_THRESHOLDS.map((days) => {
          const selected = promoDays.includes(days);
          return (
            <TouchableOpacity
              key={days}
              style={[
                styles.thresholdChip,
                {
                  borderRadius: radius.full,
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected
                    ? colors.primary
                    : colors.surfaceMuted,
                },
              ]}
              onPress={() => togglePromoThreshold(days)}
              activeOpacity={0.75}
              accessibilityRole="button"
              accessibilityLabel={`Toggle ${days} day promo expiry reminder`}
            >
              <AppText
                variant="caption"
                weight="semibold"
                color={selected ? "white" : "textPrimary"}
              >
                {days} days
              </AppText>
            </TouchableOpacity>
          );
        })}
      </View>

      <Input
        label="Upcoming Bill Reminder (0–60 days ahead)"
        placeholder="e.g. 7"
        value={billNoticeDays}
        onChangeText={(text) => {
          setBillNoticeDays(text);
          setErrorMessage(null);
        }}
        keyboardType="number-pad"
        containerStyle={{ marginTop: spacing.md }}
      />

      <Input
        label="Low Balance Warning Threshold (£)"
        placeholder="e.g. 200"
        value={lowBalanceThreshold}
        onChangeText={(text) => {
          setLowBalanceThreshold(text);
          setErrorMessage(null);
        }}
        keyboardType="decimal-pad"
      />

      <View style={{ marginTop: spacing.xs }}>
        <AlertSwitchRow
          title="Overdraft Risk Notices"
          description="Warn early if projected spending dips below zero before payday."
          value={notifyOverdraftRisk}
          onValueChange={setNotifyOverdraftRisk}
        />
        <AlertSwitchRow
          title="Loan Completion Milestones"
          description="Highlight when a fixed-term loan finishes and frees monthly cash."
          value={notifyLoanCompletion}
          onValueChange={setNotifyLoanCompletion}
        />
        <AlertSwitchRow
          title="Missed Savings Targets"
          description="Flag months where planned savings transfers have not been made yet."
          value={notifyMissedSavings}
          onValueChange={setNotifyMissedSavings}
        />
        <AlertSwitchRow
          title="Annual & Irregular Expenses"
          description="Remind you ahead of yearly bills such as MOT, car insurance, or renewals."
          value={notifyAnnualExpenses}
          onValueChange={setNotifyAnnualExpenses}
        />
      </View>

      {errorMessage ? (
        <AppText
          variant="caption"
          color="danger"
          style={{ marginTop: spacing.sm }}
        >
          {errorMessage}
        </AppText>
      ) : null}

      <AppButton
        title="Save Alert Preferences"
        onPress={handleSave}
        isLoading={isSaving}
        style={{ marginTop: spacing.md }}
      />
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  chipRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  thresholdChip: {
    paddingVertical: 7,
    paddingHorizontal: 14,
    borderWidth: 1,
  },
  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderTopWidth: 1,
  },
});
