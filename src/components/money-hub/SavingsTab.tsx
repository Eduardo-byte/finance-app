import React, { useState, useCallback, useEffect, useRef } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { User, Users, RefreshCw } from "lucide-react-native";
import { useRefreshOnAiMutation } from "../../hooks/useRefreshOnAiMutation";
import {
  SavingGoalRecord,
  SavingsResilienceResponse,
  SavingsService,
} from "../../services/savings/savings";
import {
  AccountRecord,
  AccountsService,
} from "../../services/accounts/accounts";
import { DashboardViewMode } from "../../services/dashboard/dashboard";
import { useAppTheme } from "../../theme";

import { AppCard } from "../ui/AppCard";
import { AppText } from "../ui/AppText";
import { AppSectionHeader } from "../ui/AppSectionHeader";
import { EmptyState } from "../ui/EmptyState";
import { SavingsResilienceCard } from "./SavingsResilienceCard";
import { SavingGoalCard } from "./SavingGoalCard";
import { SavingGoalModal } from "./SavingGoalModal";
import {
  SavingTransferModal,
  SavingTransferMode,
} from "./SavingTransferModal";

export const SavingsTab = () => {
  const { colors, spacing, radius } = useAppTheme();

  const [viewMode, setViewMode] = useState<DashboardViewMode>("personal");
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [savingGoals, setSavingGoals] = useState<SavingGoalRecord[]>([]);
  const [resilience, setResilience] =
    useState<SavingsResilienceResponse | null>(null);
  const [accounts, setAccounts] = useState<AccountRecord[]>([]);

  const [isGoalModalVisible, setIsGoalModalVisible] = useState(false);
  const [editingGoal, setEditingGoal] = useState<SavingGoalRecord | null>(null);

  const [isTransferVisible, setIsTransferVisible] = useState(false);
  const [transferMode, setTransferMode] =
    useState<SavingTransferMode>("contribute");
  const [transferGoal, setTransferGoal] = useState<SavingGoalRecord | null>(
    null,
  );

  const mountedRef = useRef(true);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const loadSavingsData = useCallback(async (targetView: DashboardViewMode) => {
    const requestId = ++requestSeqRef.current;
    try {
      const [goalsData, resilienceRes, accountsRes] = await Promise.all([
        SavingsService.getAll(),
        SavingsService.getResilience(targetView).catch(() => null),
        AccountsService.getAll().catch(() => [] as AccountRecord[]),
      ]);

      if (!mountedRef.current || requestId !== requestSeqRef.current) return;

      setSavingGoals(Array.isArray(goalsData) ? goalsData : []);
      setResilience(resilienceRes);
      setAccounts(Array.isArray(accountsRes) ? accountsRes : []);
      setLoadError(null);
    } catch (error) {
      if (!mountedRef.current || requestId !== requestSeqRef.current) return;
      const message =
        error instanceof Error && error.message
          ? error.message
          : "We couldn't load your savings goals right now.";
      setLoadError(message);
    } finally {
      if (mountedRef.current && requestId === requestSeqRef.current) {
        setIsLoading(false);
      }
    }
  }, []);

  const reloadCurrentView = useCallback(() => {
    return loadSavingsData(viewMode);
  }, [loadSavingsData, viewMode]);

  useFocusEffect(
    useCallback(() => {
      reloadCurrentView();
    }, [reloadCurrentView]),
  );

  useRefreshOnAiMutation(reloadCurrentView);

  const handleSwitchView = (nextView: DashboardViewMode) => {
    if (nextView === viewMode) return;
    setViewMode(nextView);
    loadSavingsData(nextView);
  };

  const handleOpenGoalModal = (goal: SavingGoalRecord | null = null) => {
    setEditingGoal(goal);
    setIsGoalModalVisible(true);
  };

  const handleOpenTransferModal = (
    goal: SavingGoalRecord,
    mode: SavingTransferMode,
  ) => {
    setTransferGoal(goal);
    setTransferMode(mode);
    setIsTransferVisible(true);
  };

  if (isLoading && savingGoals.length === 0 && !resilience) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  }

  const resilienceByGoalId = new Map(
    (resilience?.goals ?? []).map((item) => [item.id, item]),
  );

  return (
    <View style={styles.container}>
      {/* Personal / Household Resilience View Switcher */}
      <View
        style={[
          styles.viewBar,
          {
            backgroundColor: colors.surfaceMuted,
            borderRadius: radius.md,
            marginBottom: spacing.md,
          },
        ]}
      >
        <TouchableOpacity
          onPress={() => handleSwitchView("personal")}
          style={[
            styles.viewTab,
            { borderRadius: radius.sm },
            viewMode === "personal" && { backgroundColor: colors.surface },
          ]}
        >
          <User
            size={14}
            color={
              viewMode === "personal" ? colors.primary : colors.textSecondary
            }
          />
          <AppText
            variant="caption"
            weight="bold"
            color={viewMode === "personal" ? "primary" : "textSecondary"}
            style={{ marginLeft: 5 }}
          >
            Personal
          </AppText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => handleSwitchView("household")}
          style={[
            styles.viewTab,
            { borderRadius: radius.sm },
            viewMode === "household" && { backgroundColor: colors.surface },
          ]}
        >
          <Users
            size={14}
            color={
              viewMode === "household" ? colors.primary : colors.textSecondary
            }
          />
          <AppText
            variant="caption"
            weight="bold"
            color={viewMode === "household" ? "primary" : "textSecondary"}
            style={{ marginLeft: 5 }}
          >
            Household
          </AppText>
        </TouchableOpacity>
      </View>

      {loadError ? (
        <TouchableOpacity activeOpacity={0.8} onPress={reloadCurrentView}>
          <AppCard
            variant="muted"
            accentBorder="warning"
            style={{ marginBottom: spacing.sm }}
          >
            <View style={styles.errorRow}>
              <RefreshCw size={15} color={colors.warning} />
              <AppText
                variant="caption"
                color="textSecondary"
                style={{ flex: 1, marginLeft: 8 }}
              >
                {loadError} Tap to retry.
              </AppText>
            </View>
          </AppCard>
        </TouchableOpacity>
      ) : null}

      {/* Emergency Fund Coverage & 3-Bucket Resilience Breakdown */}
      <SavingsResilienceCard resilience={resilience} />

      <AppSectionHeader
        title="Savings Goals"
        actionTitle="+ Goal"
        onActionPress={() => handleOpenGoalModal(null)}
      />

      {savingGoals.length > 0 ? (
        savingGoals.map((goal) => (
          <SavingGoalCard
            key={goal.id}
            goal={goal}
            resilienceItem={resilienceByGoalId.get(goal.id)}
            onEdit={() => handleOpenGoalModal(goal)}
            onContribute={() => handleOpenTransferModal(goal, "contribute")}
            onWithdraw={() => handleOpenTransferModal(goal, "withdraw")}
          />
        ))
      ) : (
        <EmptyState
          title="No savings goals yet"
          description="Set up your emergency fund or savings pots to track coverage months and progress."
          buttonTitle="Add Savings Goal"
          onButtonPress={() => handleOpenGoalModal(null)}
        />
      )}

      <SavingGoalModal
        visible={isGoalModalVisible}
        editingGoal={editingGoal}
        accounts={accounts}
        onClose={() => setIsGoalModalVisible(false)}
        onSaved={reloadCurrentView}
      />

      <SavingTransferModal
        visible={isTransferVisible}
        mode={transferMode}
        goal={transferGoal}
        accounts={accounts}
        onClose={() => setIsTransferVisible(false)}
        onCompleted={reloadCurrentView}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
  },
  loading: {
    paddingVertical: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  viewBar: {
    flexDirection: "row",
    padding: 4,
    gap: 4,
  },
  viewTab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
  },
  errorRow: {
    flexDirection: "row",
    alignItems: "center",
  },
});
