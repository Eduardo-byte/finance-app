import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  StyleSheet,
  Alert,
  Switch,
  TouchableOpacity,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Sparkles, UserCircle, RefreshCw } from "lucide-react-native";
import { useAuthStore } from "../../store/useAuthStore";
import { useAppTheme } from "../../theme";
import AppLogger from "../../utils/logger";
import { useSettingsStore } from "../../store/useSettingsStore";
import { UserProfileResponse, UserService } from "../../services/user/user";
import {
  HouseholdService,
  HouseholdStatusResponse,
} from "../../services/household/household";
import { AlertPreferences, AlertsService } from "../../services/alerts/alerts";

// UI Primitives
import { AppScreen } from "../../components/ui/AppScreen";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { AppButton } from "../../components/ui/AppButton";
import { AiRoutingSettingsCard } from "../../ai/components/AiRoutingSettingsCard";
import { AiCredentialsSettingsCard } from "../../ai/components/AiCredentialsSettingsCard";
import { OnDeviceModelManagerCard } from "../../ai/components/OnDeviceModelManagerCard";
import {
  LocalAiModuleService,
  type InstalledLocalModel,
  type LocalAiDeviceCapabilities,
} from "../../ai/services/localAiModule";
import { listAllInstalledLocalModels } from "../../ai/services/localModelDownloader";

// Modular Settings Cards
import { PaydaySettingsCard } from "../../components/settings/PaydaySettingsCard";
import { AlertPreferencesCard } from "../../components/settings/AlertPreferencesCard";
import { HouseholdSettingsCard } from "../../components/settings/HouseholdSettingsCard";
import { SecuritySettingsCard } from "../../components/settings/SecuritySettingsCard";

export const SettingsScreen = () => {
  const { user, signOut } = useAuthStore();
  const { colors, spacing } = useAppTheme();
  const { showAiInsights, setAiInsights } = useSettingsStore();

  const [profile, setProfile] = useState<UserProfileResponse | null>(null);
  const [household, setHousehold] = useState<HouseholdStatusResponse | null>(
    null,
  );
  const [alertPreferences, setAlertPreferences] =
    useState<AlertPreferences | null>(null);
  const [localCapabilities, setLocalCapabilities] =
    useState<LocalAiDeviceCapabilities | null>(null);
  const [installedLocalModels, setInstalledLocalModels] = useState<
    InstalledLocalModel[]
  >([]);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const mountedRef = useRef(true);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refreshLocalAiStatus = useCallback(async () => {
    const [capsRes, modelsRes] = await Promise.allSettled([
      LocalAiModuleService.getCapabilities(),
      listAllInstalledLocalModels(),
    ]);
    if (!mountedRef.current) return;
    if (capsRes.status === "fulfilled") {
      setLocalCapabilities(capsRes.value);
    }
    if (modelsRes.status === "fulfilled") {
      setInstalledLocalModels(modelsRes.value);
    }
  }, []);

  const loadSettingsData = useCallback(async () => {
    const requestId = ++requestSeqRef.current;
    const [profileRes, householdRes, alertsRes] = await Promise.allSettled([
      UserService.getProfile(),
      HouseholdService.getHousehold(),
      AlertsService.getPreferences(),
    ]);
    void refreshLocalAiStatus();

    if (!mountedRef.current || requestId !== requestSeqRef.current) {
      return;
    }

    const failures: string[] = [];

    if (profileRes.status === "fulfilled" && profileRes.value) {
      setProfile(profileRes.value);
      useSettingsStore.getState().hydrateFromProfile(profileRes.value);
    } else if (profileRes.status === "rejected") {
      failures.push("profile");
    }

    if (householdRes.status === "fulfilled" && householdRes.value) {
      setHousehold(householdRes.value);
    } else if (householdRes.status === "rejected") {
      failures.push("household");
    }

    if (alertsRes.status === "fulfilled" && alertsRes.value) {
      setAlertPreferences(alertsRes.value);
    } else if (alertsRes.status === "rejected") {
      failures.push("alert preferences");
    }

    if (failures.length > 0) {
      setLoadError(
        `We couldn't refresh your ${failures.join(", ")}. Tap to try again.`,
      );
    } else {
      setLoadError(null);
    }
  }, [refreshLocalAiStatus]);

  useFocusEffect(
    useCallback(() => {
      loadSettingsData();
    }, [loadSettingsData]),
  );

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadSettingsData();
    if (mountedRef.current) {
      setRefreshing(false);
    }
  };

  const handleLogout = () => {
    Alert.alert("Log out", "Are you sure you want to log out?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Log out",
        style: "destructive",
        onPress: async () => {
          try {
            await signOut();
          } catch (error) {
            const message =
              error instanceof Error ? error.message : String(error);
            AppLogger.error("Logout failed:", message);
          }
        },
      },
    ]);
  };

  const displayName = [profile?.first_name, profile?.last_name]
    .filter((part): part is string => Boolean(part && part.trim()))
    .join(" ");

  return (
    <AppScreen
      withSafeArea={false}
      scrollable
      refreshing={refreshing}
      onRefresh={handleRefresh}
    >
      <View style={{ padding: spacing.md, paddingBottom: 60 }}>
        {loadError ? (
          <TouchableOpacity activeOpacity={0.8} onPress={loadSettingsData}>
            <AppCard
              variant="muted"
              accentBorder="warning"
              style={styles.card}
            >
              <View style={styles.inlineRow}>
                <RefreshCw size={15} color={colors.warning} />
                <AppText
                  variant="caption"
                  color="textSecondary"
                  style={{ flex: 1, marginLeft: 8 }}
                >
                  {loadError}
                </AppText>
              </View>
            </AppCard>
          </TouchableOpacity>
        ) : null}

        {/* Account Info */}
        <AppCard variant="default" style={styles.card}>
          <View style={styles.inlineRow}>
            <UserCircle size={18} color={colors.primary} />
            <AppText variant="cardTitle" weight="bold" style={{ marginLeft: 8 }}>
              Account
            </AppText>
          </View>
          {displayName ? (
            <AppText
              variant="body"
              weight="semibold"
              style={{ marginTop: spacing.xs }}
            >
              {displayName}
            </AppText>
          ) : null}
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginTop: 2 }}
          >
            Signed in as {user?.email || "your account"}
          </AppText>
        </AppCard>

        {/* Smart AI Insights Toggle */}
        <AppCard variant="default" style={styles.card}>
          <View style={styles.settingRow}>
            <View style={{ flex: 1, paddingRight: spacing.md }}>
              <View style={styles.inlineRow}>
                <Sparkles size={17} color={colors.primary} />
                <AppText
                  variant="cardTitle"
                  weight="bold"
                  style={{ marginLeft: 8 }}
                >
                  Smart AI Insights
                </AppText>
              </View>
              <AppText
                variant="caption"
                color="textSecondary"
                style={{ marginTop: 4, lineHeight: 16 }}
              >
                Show tailored financial coaching cards on your dashboard and
                Money Hub tabs.
              </AppText>
            </View>
            <Switch
              value={showAiInsights}
              onValueChange={setAiInsights}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#ffffff"
            />
          </View>
        </AppCard>

        {/* AI Provider Priority Order (4 Providers: Phone vs Mac vs Cloud) */}
        <AiRoutingSettingsCard
          localCapabilities={localCapabilities}
          installedLocalModels={installedLocalModels}
        />

        {/* Public Multi-User AI Governance & Encrypted BYOK Keys */}
        <AiCredentialsSettingsCard />

        {/* On-Device Phone AI Models (RAM Detection, 1-Tap Download, Import & Guide) */}
        <OnDeviceModelManagerCard
          capabilities={localCapabilities}
          installedModels={installedLocalModels}
          onModelsChanged={refreshLocalAiStatus}
        />

        {/* Payday, Buffer, Weekend/UK Bank Holiday Shift & Cycle Mode */}
        <PaydaySettingsCard profile={profile} onSaved={setProfile} />

        {/* Calm Alert Preferences */}
        <AlertPreferencesCard
          preferences={alertPreferences}
          onSaved={setAlertPreferences}
        />

        {/* Partner Household Sharing (via HouseholdService — zero direct Supabase table access) */}
        <HouseholdSettingsCard
          household={household}
          onHouseholdUpdated={setHousehold}
        />

        {/* Password Update */}
        <SecuritySettingsCard />

        {/* Footer */}
        <View style={[styles.footer, { marginTop: spacing.lg }]}>
          <AppButton title="Log Out" onPress={handleLogout} variant="danger" />
          <AppText
            variant="caption"
            color="textSecondary"
            align="center"
            style={{ marginTop: spacing.md }}
          >
            Cadence v1.0.0
          </AppText>
        </View>
      </View>
    </AppScreen>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 16,
  },
  inlineRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  settingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  footer: {
    width: "100%",
  },
});
