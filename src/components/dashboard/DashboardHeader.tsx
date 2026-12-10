import React from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Sun, Moon, Settings, User, Users } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../ui/AppText";
import { AppIconButton } from "../ui/AppIconButton";
import { AiHeaderButton } from "../../ai/components/AiHeaderButton";
import { DashboardViewMode } from "../../services/dashboard/dashboard";

interface DashboardHeaderProps {
  greetingName: string;
  viewMode: DashboardViewMode;
  isSwitchingView: boolean;
  onSwitchView: (nextView: DashboardViewMode) => void;
  onToggleTheme: () => void;
  onPressSettings: () => void;
}

export const DashboardHeader = ({
  greetingName,
  viewMode,
  isSwitchingView,
  onSwitchView,
  onToggleTheme,
  onPressSettings,
}: DashboardHeaderProps) => {
  const { colors, spacing, radius, isDarkMode } = useAppTheme();

  return (
    <View>
      <View style={[styles.header, { padding: spacing.md }]}>
        <View style={styles.greetingColumn}>
          <AppText variant="screenTitle" weight="bold" numberOfLines={1}>
            Hello, {greetingName}
          </AppText>
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: 2 }}
          >
            {new Date().toLocaleDateString("en-GB", {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </AppText>
        </View>
        <View style={styles.headerActions}>
          <AiHeaderButton />
          <AppIconButton
            icon={
              isDarkMode ? (
                <Sun color={colors.primary} size={20} />
              ) : (
                <Moon color={colors.primary} size={20} />
              )
            }
            onPress={onToggleTheme}
            accessibilityLabel="Toggle theme"
          />
          <AppIconButton
            icon={<Settings color={colors.primary} size={20} />}
            onPress={onPressSettings}
            accessibilityLabel="Open app settings"
          />
        </View>
      </View>

      <View style={{ paddingHorizontal: spacing.md }}>
        <View
          style={[
            styles.viewSwitcher,
            {
              backgroundColor: colors.surfaceMuted,
              borderRadius: radius.lg,
              borderColor: colors.border,
              marginBottom: spacing.sm,
            },
          ]}
        >
          <TouchableOpacity
            style={[
              styles.switcherTab,
              { borderRadius: radius.md },
              viewMode === "personal" && {
                backgroundColor: colors.surface,
              },
            ]}
            onPress={() => onSwitchView("personal")}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Switch to Personal view"
          >
            <User
              size={15}
              color={
                viewMode === "personal" ? colors.primary : colors.textSecondary
              }
            />
            <AppText
              variant="caption"
              weight="semibold"
              color={viewMode === "personal" ? "primary" : "textSecondary"}
              style={{ marginLeft: 6 }}
            >
              Personal
            </AppText>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.switcherTab,
              { borderRadius: radius.md },
              viewMode === "household" && {
                backgroundColor: colors.surface,
              },
            ]}
            onPress={() => onSwitchView("household")}
            activeOpacity={0.75}
            accessibilityRole="button"
            accessibilityLabel="Switch to Household view"
          >
            <Users
              size={15}
              color={
                viewMode === "household" ? colors.primary : colors.textSecondary
              }
            />
            <AppText
              variant="caption"
              weight="semibold"
              color={viewMode === "household" ? "primary" : "textSecondary"}
              style={{ marginLeft: 6 }}
            >
              Household
            </AppText>
          </TouchableOpacity>
        </View>

        {isSwitchingView && (
          <View style={styles.switchingRow}>
            <ActivityIndicator size="small" color={colors.primary} />
            <AppText
              variant="caption"
              color="textSecondary"
              style={{ marginLeft: 8 }}
            >
              Updating {viewMode} view...
            </AppText>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  greetingColumn: {
    flex: 1,
  },
  headerActions: {
    flexDirection: "row",
    gap: 10,
  },
  viewSwitcher: {
    flexDirection: "row",
    padding: 4,
    borderWidth: 1,
    gap: 4,
  },
  switcherTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  switchingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 6,
  },
});
