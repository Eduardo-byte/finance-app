import React, { useState, useEffect } from "react";
import {
  View,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
} from "react-native";
import { Sparkles } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppText } from "../../components/ui/AppText";
import { AppCard } from "../../components/ui/AppCard";
import { DashboardService } from "../../services/dashboard/dashboard";
import { AppAiChatModal } from "./AppAiChatModal";
import { useAuthStore } from "../../store/useAuthStore";
import { useSettingsStore } from "../../store/useSettingsStore";

interface PageAiInsightProps {
  type: "accounts" | "budgets" | "transactions" | "analytics";
}

const STATIC_FALLBACK_INSIGHTS: Record<PageAiInsightProps["type"], string> = {
  accounts:
    "Keep spending accounts separate from protected savings and credit limits for accurate liquidity.",
  budgets:
    "Set clear monthly category limits so you can pace spending without double-counting bills.",
  transactions:
    "Review recent expenses, transfers, and shared splits to keep your cash flow up to date.",
  analytics:
    "Compare your spending by category and nature across personal and household views.",
};

// Scoped by userId so switching accounts never shows another user's cached insights
let cachedUserId: string | null = null;
let cachedInsights: Record<string, string> | null = null;
let lastFetchTime = 0;
const CACHE_TTL = 3 * 60 * 1000; // 3 minutes

export function clearPageAiInsightCache() {
  cachedUserId = null;
  cachedInsights = null;
  lastFetchTime = 0;
}

export const PageAiInsight = ({ type }: PageAiInsightProps) => {
  const { colors, spacing } = useAppTheme();
  const showAiInsights = useSettingsStore((state) => state.showAiInsights);
  const activeUserId = useAuthStore((state) => state.user?.id ?? null);
  const [insight, setInsight] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isChatVisible, setIsChatVisible] = useState(false);

  useEffect(() => {
    if (!showAiInsights || !activeUserId) {
      setInsight(STATIC_FALLBACK_INSIGHTS[type]);
      return;
    }
    let isMounted = true;

    const loadInsight = async () => {
      const now = Date.now();

      if (
        cachedInsights &&
        cachedUserId === activeUserId &&
        now - lastFetchTime < CACHE_TTL
      ) {
        if (isMounted) {
          setInsight(cachedInsights[type] || STATIC_FALLBACK_INSIGHTS[type]);
        }
        return;
      }

      if (isMounted) {
        setIsLoading(true);
      }

      try {
        const result = await DashboardService.getStats({
          showAiInsights: "true",
        });

        if (result && result.pageInsights) {
          cachedUserId = activeUserId;
          cachedInsights = result.pageInsights;
          lastFetchTime = Date.now();

          if (isMounted) {
            setInsight(
              result.pageInsights[type] || STATIC_FALLBACK_INSIGHTS[type],
            );
          }
        }
      } catch (err) {
        console.warn("[AI INSIGHT] Failed to fetch fresh page insights:", err);
        if (isMounted) {
          setInsight(STATIC_FALLBACK_INSIGHTS[type]);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    void loadInsight();

    return () => {
      isMounted = false;
    };
  }, [type, showAiInsights, activeUserId]);

  if (isLoading) {
    return (
      <AppCard
        variant="muted"
        style={[
          styles.card,
          { marginVertical: spacing.sm, borderColor: colors.border },
        ]}
      >
        <View style={styles.container}>
          <ActivityIndicator size="small" color={colors.accent} />
          <AppText
            variant="caption"
            color="textSecondary"
            style={{ marginLeft: spacing.sm }}
          >
            AI Copilot is analyzing page ledger...
          </AppText>
        </View>
      </AppCard>
    );
  }

  if (!insight) return null;

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setIsChatVisible(true)}
      >
        <AppCard
          variant="muted"
          style={[
            styles.card,
            { marginVertical: spacing.sm, borderColor: colors.border },
          ]}
        >
          <View style={styles.container}>
            <View
              style={[
                styles.iconWrapper,
                { backgroundColor: colors.accent + "15" },
              ]}
            >
              <Sparkles size={16} color={colors.accent} />
            </View>
            <AppText
              variant="body"
              weight="medium"
              style={[
                styles.text,
                { color: colors.textPrimary, marginLeft: spacing.sm },
              ]}
            >
              {insight}
            </AppText>
          </View>
        </AppCard>
      </TouchableOpacity>

      <AppAiChatModal
        visible={isChatVisible}
        onClose={() => setIsChatVisible(false)}
        initialPrompt={insight}
      />
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    padding: 12,
    borderRadius: 12,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconWrapper: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
  },
});
