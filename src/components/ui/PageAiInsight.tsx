import React, { useState, useEffect } from 'react';
import { View, StyleSheet, ActivityIndicator, TouchableOpacity } from 'react-native';
import { Sparkles } from 'lucide-react-native';
import { useAppTheme } from '../../theme';
import { AppText } from './AppText';
import { AppCard } from './AppCard';
import { DashboardService } from '../../services/dashboard';
import { AppAiChatModal } from './AppAiChatModal';
import { useSettingsStore } from '../../store/useSettingsStore';

interface PageAiInsightProps {
    type: 'accounts' | 'budgets' | 'transactions' | 'analytics';
}

// Highly efficient client-side static caching layer
// Shared across all screens to prevent duplicate API fetches when navigating
let cachedInsights: Record<string, string> | null = null;
let lastFetchTime = 0;
const CACHE_TTL = 3 * 60 * 1000; // 3 minutes

export const PageAiInsight = ({ type }: PageAiInsightProps) => {
    const { colors, spacing } = useAppTheme();
    const showAiInsights = useSettingsStore((state) => state.showAiInsights);
    const [insight, setInsight] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isChatVisible, setIsChatVisible] = useState(false);

    useEffect(() => {
        if (!showAiInsights) {
            const fallbacks: Record<string, string> = {
                accounts: "🏦 Maintain custom savings pots and link accounts securely to track net worth.",
                budgets: "📊 Set targeted category caps to avoid overspending and enforce monthly savings.",
                transactions: "🔍 Monitor recent logs and transaction notes to track splitted balances.",
                analytics: "📈 Double-chart spending splits Category and Nature values dynamically."
            };
            setInsight(fallbacks[type]);
            return;
        }
        let isMounted = true;

        const loadInsight = async () => {
            const now = Date.now();

            // Check cache validity
            if (cachedInsights && (now - lastFetchTime < CACHE_TTL)) {
                if (isMounted) {
                    setInsight(cachedInsights[type] || null);
                }
                return;
            }

            // Otherwise, fetch fresh insights once and share
            if (isMounted) {
                setIsLoading(true);
            }

            try {
                console.log(`[AI INSIGHT] Cache missed or expired. Fetching fresh page insights...`);
                const result = await DashboardService.getStats({ showAiInsights: 'true' });

                if (result && result.pageInsights) {
                    cachedInsights = result.pageInsights;
                    lastFetchTime = Date.now();

                    if (isMounted) {
                        setInsight(result.pageInsights[type] || null);
                    }
                }
            } catch (err) {
                console.warn('[AI INSIGHT] Failed to fetch fresh page insights:', err);
                // Fallback to static rule-based defaults if any error occurs or offline
                const fallbacks: Record<string, string> = {
                    accounts: "🏦 Maintain custom savings pots and link accounts securely to track net worth.",
                    budgets: "📊 Set targeted category caps to avoid overspending and enforce monthly savings.",
                    transactions: "🔍 Monitor recent logs and transaction notes to track splitted balances.",
                    analytics: "📈 Double-chart spending splits Category and Nature values dynamically."
                };
                if (isMounted) {
                    setInsight(fallbacks[type]);
                }
            } finally {
                if (isMounted) {
                    setIsLoading(false);
                }
            }
        };

        loadInsight();

        return () => {
            isMounted = false;
        };
    }, [type, showAiInsights]);

    if (isLoading) {
        return (
            <AppCard variant="muted" style={[styles.card, { marginVertical: spacing.sm, borderColor: colors.border }]}>
                <View style={styles.container}>
                    <ActivityIndicator size="small" color={colors.accent} />
                    <AppText variant="caption" color="textSecondary" style={{ marginLeft: spacing.sm }}>
                        AI Copilot is analyzing page ledger...
                    </AppText>
                </View>
            </AppCard>
        );
    }

    if (!insight) return null;

    return (
        <>
            <TouchableOpacity activeOpacity={0.8} onPress={() => setIsChatVisible(true)}>
                <AppCard variant="muted" style={[styles.card, { marginVertical: spacing.sm, borderColor: colors.border }]}>
                    <View style={styles.container}>
                        <View style={[styles.iconWrapper, { backgroundColor: colors.accent + '15' }]}>
                            <Sparkles size={16} color={colors.accent} />
                        </View>
                        <AppText variant="body" weight="medium" style={[styles.text, { color: colors.textPrimary, marginLeft: spacing.sm }]}>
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
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconWrapper: {
        width: 28,
        height: 28,
        borderRadius: 14,
        alignItems: 'center',
        justifyContent: 'center',
    },
    text: {
        flex: 1,
        fontSize: 13,
        lineHeight: 18,
    },
});
