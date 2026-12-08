import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { Lock, Users } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import { ChipOption, ChipOptionGroup } from "../ui/ChipOptionGroup";
import { Input } from "../ui/Input";
import {
  AllocationMode,
  ResponsibilityType,
  TransactionScope,
} from "../../services/transactions/transactions";
import {
  PayerRole,
  RESPONSIBILITY_OPTIONS,
  getResponsibilityHelperText,
  parseGbpAmountMinor,
} from "../../utils/transactionFormatting";
import { formatGbp } from "../../utils/formatters";

interface CoupleSplitSelectorProps {
  scope: TransactionScope;
  amountText: string;
  partnerId: string | null;
  partnerName: string | null;
  responsibilityType: ResponsibilityType;
  payerRole: PayerRole;
  allocationMode: AllocationMode;
  customMyShareText: string;
  isEditing: boolean;
  hasEditedSplit: boolean;
  onChangeResponsibility: (value: ResponsibilityType) => void;
  onChangePayerRole: (value: PayerRole) => void;
  onChangeAllocationMode: (value: AllocationMode) => void;
  onChangeCustomMyShare: (value: string) => void;
  onSwitchToShared: () => void;
}

export const CoupleSplitSelector = ({
  scope,
  amountText,
  partnerId,
  partnerName,
  responsibilityType,
  payerRole,
  allocationMode,
  customMyShareText,
  isEditing,
  hasEditedSplit,
  onChangeResponsibility,
  onChangePayerRole,
  onChangeAllocationMode,
  onChangeCustomMyShare,
  onSwitchToShared,
}: CoupleSplitSelectorProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const partnerLabel = partnerName || "Partner";

  if (scope === "private") {
    return (
      <View
        style={[
          styles.privateBox,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor: colors.border,
            borderRadius: radius.md,
            marginTop: spacing.md,
          },
        ]}
      >
        <View style={styles.privateHeader}>
          <Lock size={15} color={colors.textSecondary} />
          <AppText variant="caption" weight="semibold" color="textPrimary">
            Private to you
          </AppText>
        </View>
        <AppText variant="caption" color="textSecondary" style={styles.helperText}>
          Private transactions stay hidden from your partner and cannot be split.
        </AppText>
        {partnerId ? (
          <TouchableOpacity
            onPress={onSwitchToShared}
            style={[styles.switchButton, { borderColor: colors.primary }]}
            activeOpacity={0.75}
          >
            <AppText variant="caption" weight="semibold" color="primary">
              Switch to Shared to split with {partnerLabel}
            </AppText>
          </TouchableOpacity>
        ) : null}
      </View>
    );
  }

  const payerOptions: ChipOption<PayerRole>[] = partnerId
    ? [
        { value: "me", label: "Me" },
        { value: "partner", label: partnerLabel },
        { value: "joint", label: "Joint Pool" },
      ]
    : [
        { value: "me", label: "Me" },
        { value: "joint", label: "Joint Pool" },
      ];

  const splitOptions: ChipOption<AllocationMode>[] = [
    { value: "mine", label: "100% Mine" },
    { value: "equal_split", label: "50 / 50" },
    { value: "partner", label: `100% ${partnerLabel}` },
    { value: "custom", label: "Custom £" },
  ];

  const totalMinor = parseGbpAmountMinor(amountText);
  const myShareMinor = parseGbpAmountMinor(customMyShareText);
  const hasValidTotal = totalMinor !== null && !Number.isNaN(totalMinor) && totalMinor > 0;
  const hasValidMyShare =
    myShareMinor !== null && !Number.isNaN(myShareMinor) && myShareMinor >= 0;
  const partnerRemainderMinor =
    hasValidTotal && hasValidMyShare ? totalMinor - myShareMinor : null;
  const exceedsTotal = partnerRemainderMinor !== null && partnerRemainderMinor < 0;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surfaceMuted,
          borderColor: colors.border,
          borderRadius: radius.md,
          marginTop: spacing.md,
        },
      ]}
    >
      <View style={styles.sectionTitleRow}>
        <Users size={15} color={colors.primary} />
        <AppText variant="caption" weight="bold" color="textPrimary">
          Couple Responsibility & Splits
        </AppText>
      </View>

      <ChipOptionGroup
        label="Responsibility Mode"
        options={RESPONSIBILITY_OPTIONS}
        selectedValue={responsibilityType}
        onSelect={onChangeResponsibility}
      />
      <AppText variant="caption" color="textSecondary" style={styles.helperText}>
        {getResponsibilityHelperText(responsibilityType, partnerName)}
      </AppText>

      <ChipOptionGroup
        label="Paid By"
        options={payerOptions}
        selectedValue={payerRole}
        onSelect={onChangePayerRole}
      />

      {partnerId ? (
        <>
          <ChipOptionGroup
            label="Cost Split"
            options={splitOptions}
            selectedValue={allocationMode}
            onSelect={onChangeAllocationMode}
          />

          {isEditing && !hasEditedSplit ? (
            <AppText variant="caption" color="textSecondary" style={styles.helperText}>
              Your existing split ratio stays intact unless you pick a new split option.
            </AppText>
          ) : null}

          {allocationMode === "custom" ? (
            <View style={styles.customBox}>
              <Input
                label="Your Share (£)"
                placeholder="0.00"
                keyboardType="decimal-pad"
                value={customMyShareText}
                onChangeText={onChangeCustomMyShare}
                containerStyle={{ marginVertical: 4 }}
              />
              {partnerRemainderMinor !== null ? (
                <AppText
                  variant="caption"
                  weight="semibold"
                  color={exceedsTotal ? "danger" : "primary"}
                  style={styles.remainderText}
                >
                  {exceedsTotal
                    ? `Your share exceeds the total by ${formatGbp(Math.abs(partnerRemainderMinor) / 100)}.`
                    : `${partnerLabel}'s share: ${formatGbp(partnerRemainderMinor / 100)}`}
                </AppText>
              ) : (
                <AppText variant="caption" color="textSecondary" style={styles.remainderText}>
                  Enter an amount above to preview {partnerLabel}&apos;s share.
                </AppText>
              )}
            </View>
          ) : null}
        </>
      ) : (
        <AppText variant="caption" color="textSecondary" style={styles.helperText}>
          Link a partner in Settings to split transactions 50/50 or with custom GBP shares.
        </AppText>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    padding: 12,
  },
  privateBox: {
    borderWidth: 1,
    padding: 12,
  },
  privateHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  helperText: {
    marginTop: 6,
    lineHeight: 18,
  },
  switchButton: {
    marginTop: 10,
    alignSelf: "flex-start",
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
  },
  customBox: {
    marginTop: 8,
  },
  remainderText: {
    marginTop: 4,
  },
});
