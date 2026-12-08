import React from "react";
import { View, StyleSheet } from "react-native";
import { LineChart, SlidersHorizontal } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppButton } from "../ui/AppButton";

interface AnalyticsModePreviewCardProps {
  mode: "forecast" | "what_if";
  onBackToSpending: () => void;
}

const MODE_COPY = {
  forecast: {
    title: "24-Month Cash Flow Forecast",
    subtitle: "Coming next in Milestone 11.6",
    description:
      "Compare 3, 6, 12, and 24-month Optimistic, Expected, and Conservative trajectories across your cash balance, savings, debts, and net worth, including loan-completion jumps and potential shortage dates.",
    highlights: [
      "Personal and Household forecast trajectories",
      "Monthly breakdown drawer with exact assumptions",
      "Early warning dates when projected cash dips below your safe buffer",
    ],
  },
  what_if: {
    title: "What-If Scenario Simulator",
    subtitle: "Coming next in Milestone 11.6",
    description:
      "Test big decisions before committing — like buying a car, financing a sofa, taking a holiday, paying off a card, or a salary change — and compare each scenario side by side against your baseline.",
    highlights: [
      "13 ready-made UK household scenario presets",
      "Save, edit, and compare scenarios against baseline cash flow",
      "Convert approved scenarios into Planned Events when you are ready",
    ],
  },
} as const;

export const AnalyticsModePreviewCard = ({
  mode,
  onBackToSpending,
}: AnalyticsModePreviewCardProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const copy = MODE_COPY[mode];

  return (
    <View style={{ paddingHorizontal: spacing.md, paddingBottom: 40 }}>
      <AppCard variant="elevated" style={styles.card}>
        <View
          style={[
            styles.iconCircle,
            {
              backgroundColor: `${colors.primary}15`,
              borderRadius: radius.full,
            },
          ]}
        >
          {mode === "forecast" ? (
            <LineChart size={26} color={colors.primary} />
          ) : (
            <SlidersHorizontal size={26} color={colors.primary} />
          )}
        </View>

        <AppText variant="sectionTitle" weight="bold" align="center">
          {copy.title}
        </AppText>
        <AppText
          variant="label"
          weight="semibold"
          color="primary"
          align="center"
          style={{ marginTop: 4 }}
        >
          {copy.subtitle}
        </AppText>

        <AppText
          variant="body"
          color="textSecondary"
          align="center"
          style={{ marginTop: spacing.sm }}
        >
          {copy.description}
        </AppText>

        <View
          style={[
            styles.highlightBox,
            {
              backgroundColor: colors.surfaceMuted,
              borderRadius: radius.md,
              marginTop: spacing.md,
            },
          ]}
        >
          {copy.highlights.map((item) => (
            <View key={item} style={styles.highlightRow}>
              <View
                style={[
                  styles.bullet,
                  { backgroundColor: colors.primary },
                ]}
              />
              <AppText variant="caption" color="textPrimary" style={{ flex: 1 }}>
                {item}
              </AppText>
            </View>
          ))}
        </View>

        <AppButton
          title="Back to Spending & Cash Flow"
          variant="outline"
          onPress={onBackToSpending}
          style={{ marginTop: spacing.lg }}
        />
      </AppCard>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginVertical: 0,
    paddingVertical: 22,
  },
  iconCircle: {
    width: 54,
    height: 54,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  highlightBox: {
    padding: 12,
    gap: 8,
  },
  highlightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
});
