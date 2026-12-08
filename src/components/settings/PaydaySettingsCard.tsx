import React, { useEffect, useRef, useState } from "react";
import { View, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { CalendarClock } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";
import { Input } from "../ui/Input";
import { UserProfileResponse, UserService } from "../../services/user/user";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";

export type PaydayWeekendAdjustment =
  | "none"
  | "previous_working_day"
  | "next_working_day";

export type ReportingCycleMode = "payday" | "calendar";

const WEEKEND_OPTIONS: {
  value: PaydayWeekendAdjustment;
  label: string;
  helper: string;
}[] = [
  {
    value: "previous_working_day",
    label: "Previous working day",
    helper: "Paid earlier if payday falls on a weekend or UK bank holiday.",
  },
  {
    value: "next_working_day",
    label: "Next working day",
    helper: "Paid on the next working day after weekends or bank holidays.",
  },
  {
    value: "none",
    label: "Exact calendar day",
    helper: "Keep the exact day of the month without shifting.",
  },
];

const CYCLE_OPTIONS: { value: ReportingCycleMode; label: string }[] = [
  { value: "payday", label: "Payday to Payday" },
  { value: "calendar", label: "Calendar Month" },
];

interface PaydaySettingsCardProps {
  profile: UserProfileResponse | null;
  onSaved: (updated: UserProfileResponse) => void;
}

function normalizeWeekendAdjustment(
  value?: string | null,
): PaydayWeekendAdjustment {
  if (
    value === "previous_working_day" ||
    value === "next_working_day" ||
    value === "none"
  ) {
    return value;
  }
  return "none";
}

function normalizeCycleMode(value?: string | null): ReportingCycleMode {
  return value === "calendar" ? "calendar" : "payday";
}

export const PaydaySettingsCard = ({
  profile,
  onSaved,
}: PaydaySettingsCardProps) => {
  const { colors, spacing, radius } = useAppTheme();

  const [paydayDay, setPaydayDay] = useState("1");
  const [minimumSafeBuffer, setMinimumSafeBuffer] = useState("0");
  const [weekendAdjustment, setWeekendAdjustment] =
    useState<PaydayWeekendAdjustment>("none");
  const [reportingCycleMode, setReportingCycleMode] =
    useState<ReportingCycleMode>("payday");
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isSavingRef = useRef(false);

  useEffect(() => {
    if (!profile) return;
    setPaydayDay(String(profile.payday_day ?? 1));
    setMinimumSafeBuffer(String(profile.minimum_safe_buffer ?? 0));
    setWeekendAdjustment(
      normalizeWeekendAdjustment(profile.payday_weekend_adjustment),
    );
    setReportingCycleMode(normalizeCycleMode(profile.reporting_cycle_mode));
  }, [profile]);

  const handleSave = async () => {
    if (isSavingRef.current) return;

    const trimmedDay = paydayDay.trim();
    const parsedDay = Number(trimmedDay);
    if (
      !trimmedDay ||
      !Number.isInteger(parsedDay) ||
      parsedDay < 1 ||
      parsedDay > 31
    ) {
      setErrorMessage("Payday day must be a whole number between 1 and 31.");
      return;
    }

    const parsedBuffer = Number(minimumSafeBuffer.trim().replace(/,/g, ""));
    if (!Number.isFinite(parsedBuffer) || parsedBuffer < 0) {
      setErrorMessage("Minimum safe buffer must be £0 or higher.");
      return;
    }

    isSavingRef.current = true;
    setIsSaving(true);
    setErrorMessage(null);

    try {
      const updated = await UserService.updateProfile({
        payday_day: parsedDay,
        minimum_safe_buffer: Number(parsedBuffer.toFixed(2)),
        payday_weekend_adjustment: weekendAdjustment,
        reporting_cycle_mode: reportingCycleMode,
      });
      onSaved(updated);
      useFinanceRefreshStore.getState().triggerRefresh("profile");
      Alert.alert(
        "Payday settings saved",
        "Your payday cycle and safety buffer are updated.",
      );
    } catch (error) {
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't save your payday settings. Please try again.";
      setErrorMessage(message);
    } finally {
      isSavingRef.current = false;
      setIsSaving(false);
    }
  };

  const selectedWeekendHelper =
    WEEKEND_OPTIONS.find((item) => item.value === weekendAdjustment)?.helper ??
    "";

  return (
    <AppCard variant="default" style={styles.card}>
      <View style={styles.headerRow}>
        <CalendarClock size={18} color={colors.primary} />
        <AppText variant="cardTitle" weight="bold" style={{ marginLeft: 8 }}>
          Payday & Reporting Cycle
        </AppText>
      </View>

      <AppText
        variant="caption"
        color="textSecondary"
        style={{ marginTop: 4, marginBottom: spacing.sm, lineHeight: 18 }}
      >
        Controls how your Safe to Spend window, countdown, and monthly reports
        line up with your salary date.
      </AppText>

      <Input
        label="Payday Day of Month (1–31)"
        placeholder="e.g. 25"
        value={paydayDay}
        onChangeText={(text) => {
          setPaydayDay(text);
          setErrorMessage(null);
        }}
        keyboardType="number-pad"
      />

      <Input
        label="Minimum Safe Buffer (£)"
        placeholder="e.g. 250"
        value={minimumSafeBuffer}
        onChangeText={(text) => {
          setMinimumSafeBuffer(text);
          setErrorMessage(null);
        }}
        keyboardType="decimal-pad"
      />

      {/* Reporting Cycle Mode */}
      <View style={{ marginTop: spacing.sm }}>
        <AppText
          variant="label"
          weight="semibold"
          color="textSecondary"
          style={{ marginBottom: 6 }}
        >
          Reporting Cycle Mode
        </AppText>
        <View style={styles.segmentedRow}>
          {CYCLE_OPTIONS.map((option) => {
            const isSelected = reportingCycleMode === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.segmentedPill,
                  {
                    borderRadius: radius.md,
                    borderColor: isSelected ? colors.primary : colors.border,
                    backgroundColor: isSelected
                      ? colors.primary
                      : colors.surfaceMuted,
                  },
                ]}
                onPress={() => {
                  setReportingCycleMode(option.value);
                  setErrorMessage(null);
                }}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel={`Select ${option.label} reporting cycle`}
              >
                <AppText
                  variant="caption"
                  weight="semibold"
                  color={isSelected ? "white" : "textPrimary"}
                  numberOfLines={1}
                >
                  {option.label}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Weekend & UK Bank Holiday Adjustment */}
      <View style={{ marginTop: spacing.md }}>
        <AppText
          variant="label"
          weight="semibold"
          color="textSecondary"
          style={{ marginBottom: 6 }}
        >
          Weekend & UK Bank Holiday Shift
        </AppText>
        <View style={styles.optionStack}>
          {WEEKEND_OPTIONS.map((option) => {
            const isSelected = weekendAdjustment === option.value;
            return (
              <TouchableOpacity
                key={option.value}
                style={[
                  styles.optionRow,
                  {
                    borderRadius: radius.md,
                    borderColor: isSelected ? colors.primary : colors.border,
                    backgroundColor: isSelected
                      ? colors.surfaceMuted
                      : colors.surface,
                  },
                ]}
                onPress={() => {
                  setWeekendAdjustment(option.value);
                  setErrorMessage(null);
                }}
                activeOpacity={0.75}
                accessibilityRole="button"
                accessibilityLabel={`Set payday adjustment to ${option.label}`}
              >
                <View
                  style={[
                    styles.radioOuter,
                    {
                      borderColor: isSelected ? colors.primary : colors.border,
                    },
                  ]}
                >
                  {isSelected ? (
                    <View
                      style={[
                        styles.radioInner,
                        { backgroundColor: colors.primary },
                      ]}
                    />
                  ) : null}
                </View>
                <AppText
                  variant="caption"
                  weight={isSelected ? "bold" : "medium"}
                  color={isSelected ? "primary" : "textPrimary"}
                  style={{ flex: 1 }}
                >
                  {option.label}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </View>
        {selectedWeekendHelper ? (
          <AppText
            variant="label"
            color="textSecondary"
            style={{ marginTop: 6, lineHeight: 16 }}
          >
            {selectedWeekendHelper}
          </AppText>
        ) : null}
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
        title="Save Payday Settings"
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
  segmentedRow: {
    flexDirection: "row",
    gap: 8,
  },
  segmentedPill: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    alignItems: "center",
  },
  optionStack: {
    gap: 8,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderWidth: 1,
    gap: 10,
  },
  radioOuter: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});
