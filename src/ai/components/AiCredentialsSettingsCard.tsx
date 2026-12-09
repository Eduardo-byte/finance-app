import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import {
  Cloud,
  KeyRound,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wifi,
} from "lucide-react-native";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { useAppTheme } from "../../theme";
import { useSettingsStore } from "../../store/useSettingsStore";
import {
  AiCredentialsService,
  type AiCredentialsStatusResponse,
  type ByokProvider,
  isPrivateLanOllamaUrl,
  testDirectLanOllama,
} from "../services/aiCredentials";
import {
  AiCredentialProviderRow,
  type ProviderFeedback,
} from "./AiCredentialProviderRow";

const PROVIDER_LABELS: Record<ByokProvider, string> = {
  openai: "OpenAI API Key",
  gemini: "Google Gemini API Key",
  ollama: "Personal Ollama URL",
};

function extractCleanError(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message.trim().length > 0) {
    return err.message.trim();
  }
  return fallback;
}

export const AiCredentialsSettingsCard = () => {
  const { colors, spacing, radius } = useAppTheme();
  const userRole = useSettingsStore((s) => s.userRole);
  const setUserRole = useSettingsStore((s) => s.setUserRole);
  const setPersonalOllamaLanUrl = useSettingsStore(
    (s) => s.setPersonalOllamaLanUrl,
  );

  const [status, setStatus] = useState<AiCredentialsStatusResponse | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [busyProvider, setBusyProvider] = useState<ByokProvider | null>(null);
  const [inputs, setInputs] = useState<Record<ByokProvider, string>>({
    openai: "",
    gemini: "",
    ollama: "",
  });
  const [feedback, setFeedback] = useState<
    Partial<Record<ByokProvider, ProviderFeedback>>
  >({});

  const syncStoreFromStatus = useCallback(
    (next: AiCredentialsStatusResponse) => {
      setStatus(next);
      setUserRole(next.role);
      const ollama = next.credentials.ollama;
      setPersonalOllamaLanUrl(
        ollama.configured &&
          ollama.connectionMode === "direct_lan" &&
          ollama.baseUrl
          ? ollama.baseUrl
          : null,
      );
    },
    [setPersonalOllamaLanUrl, setUserRole],
  );

  const loadStatus = useCallback(async () => {
    setLoading(true);
    try {
      const data = await AiCredentialsService.getStatus();
      syncStoreFromStatus(data);
    } catch {
      // Keep calm fallback banner if temporarily offline
    } finally {
      setLoading(false);
    }
  }, [syncStoreFromStatus]);

  useEffect(() => {
    void loadStatus();
  }, [loadStatus]);

  const handleSave = async (provider: ByokProvider) => {
    const rawValue = inputs[provider].trim();
    if (!rawValue) {
      setFeedback((prev) => ({
        ...prev,
        [provider]: {
          tone: "error",
          message:
            provider === "ollama"
              ? "Enter your Personal Ollama URL before saving."
              : `Paste your ${PROVIDER_LABELS[provider]} before saving.`,
        },
      }));
      return;
    }

    setBusyProvider(provider);
    setFeedback((prev) => ({ ...prev, [provider]: undefined }));
    try {
      const updated = await AiCredentialsService.saveCredential(
        provider === "ollama"
          ? { provider, baseUrl: rawValue }
          : { provider, apiKey: rawValue },
      );
      syncStoreFromStatus(updated);
      setInputs((prev) => ({ ...prev, [provider]: "" }));
      const modeHint =
        provider === "ollama"
          ? updated.credentials.ollama.connectionMode === "direct_lan"
            ? "Saved for direct home Wi-Fi connection from your phone."
            : "Saved for encrypted HTTPS backend connection."
          : "Encrypted and saved safely to your private account.";
      setFeedback((prev) => ({
        ...prev,
        [provider]: { tone: "success", message: modeHint },
      }));
    } catch (err) {
      setFeedback((prev) => ({
        ...prev,
        [provider]: {
          tone: "error",
          message: extractCleanError(
            err,
            "We couldn't save that setting right now. Check the value and try again.",
          ),
        },
      }));
    } finally {
      setBusyProvider(null);
    }
  };

  const handleTest = async (provider: ByokProvider) => {
    const draftValue = inputs[provider].trim();
    setBusyProvider(provider);
    setFeedback((prev) => ({ ...prev, [provider]: undefined }));
    try {
      if (provider === "ollama") {
        const targetUrl =
          draftValue || status?.credentials.ollama.baseUrl || "";
        if (!targetUrl) {
          setFeedback((prev) => ({
            ...prev,
            ollama: {
              tone: "error",
              message: "Enter or save a Personal Ollama URL before testing.",
            },
          }));
          return;
        }
        if (isPrivateLanOllamaUrl(targetUrl)) {
          const directRes = await testDirectLanOllama(targetUrl);
          setFeedback((prev) => ({
            ...prev,
            ollama: {
              tone: directRes.ok ? "success" : "error",
              message: directRes.message,
            },
          }));
          return;
        }
      }

      const res = await AiCredentialsService.testCredential(
        provider === "ollama"
          ? { provider, baseUrl: draftValue || undefined }
          : { provider, apiKey: draftValue || undefined },
      );
      setFeedback((prev) => ({
        ...prev,
        [provider]: {
          tone: res.ok ? "success" : "error",
          message: res.message,
        },
      }));
      if (status) {
        void loadStatus();
      }
    } catch (err) {
      setFeedback((prev) => ({
        ...prev,
        [provider]: {
          tone: "error",
          message: extractCleanError(
            err,
            "We couldn't test that connection right now.",
          ),
        },
      }));
    } finally {
      setBusyProvider(null);
    }
  };

  const handleRemove = (provider: ByokProvider) => {
    Alert.alert(
      `Remove ${PROVIDER_LABELS[provider]}?`,
      "Your saved credential will be permanently deleted from your account.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Remove",
          style: "destructive",
          onPress: async () => {
            setBusyProvider(provider);
            try {
              const updated =
                await AiCredentialsService.removeCredential(provider);
              syncStoreFromStatus(updated);
              setInputs((prev) => ({ ...prev, [provider]: "" }));
              setFeedback((prev) => ({
                ...prev,
                [provider]: {
                  tone: "success",
                  message: `${PROVIDER_LABELS[provider]} removed.`,
                },
              }));
            } catch (err) {
              setFeedback((prev) => ({
                ...prev,
                [provider]: {
                  tone: "error",
                  message: extractCleanError(
                    err,
                    "We couldn't remove that key right now.",
                  ),
                },
              }));
            } finally {
              setBusyProvider(null);
            }
          },
        },
      ],
    );
  };

  const isSuperAdmin =
    status?.canUseOwnerManagedAi ?? userRole === "super_admin";
  const openAi = status?.credentials.openai;
  const gemini = status?.credentials.gemini;
  const ollama = status?.credentials.ollama;

  return (
    <AppCard variant="default" style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.inlineRow}>
          <KeyRound size={17} color={colors.primary} />
          <AppText variant="cardTitle" weight="bold" style={{ marginLeft: 8 }}>
            AI Keys & Access
          </AppText>
        </View>
        <TouchableOpacity
          onPress={() => void loadStatus()}
          disabled={loading}
          accessibilityRole="button"
          accessibilityLabel="Refresh AI key status"
          style={styles.refreshBtn}
        >
          {loading ? (
            <ActivityIndicator size="small" color={colors.primary} />
          ) : (
            <RefreshCw size={15} color={colors.textSecondary} />
          )}
        </TouchableOpacity>
      </View>

      <View
        style={[
          styles.roleBanner,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor: colors.primary,
            borderRadius: radius.md,
            marginTop: spacing.sm,
          },
        ]}
      >
        <View style={styles.inlineRow}>
          {isSuperAdmin ? (
            <ShieldCheck size={16} color={colors.primary} />
          ) : (
            <Sparkles size={16} color={colors.primary} />
          )}
          <AppText
            variant="caption"
            weight="bold"
            color="primary"
            style={{ marginLeft: 6, flex: 1 }}
          >
            {isSuperAdmin
              ? "Super Admin · Managed AI Included"
              : "Standard Account · Free On-Device AI & BYOK"}
          </AppText>
        </View>
        <AppText
          variant="caption"
          color="textSecondary"
          style={{ marginTop: 4, lineHeight: 16 }}
        >
          {isSuperAdmin
            ? "Your account includes server-hosted OpenAI, Gemini, and Mac Ollama access. Personal keys below are optional and strictly private to you."
            : "Core finance tools and On-Device Phone AI are free. Add your own encrypted API key or Personal Ollama URL below for cloud or home-PC AI."}
        </AppText>
      </View>

      <AiCredentialProviderRow
        title="OpenAI API Key"
        placeholder={
          openAi?.configured ? "Enter a new key to replace..." : "sk-proj-..."
        }
        helper="Encrypted at rest. Never shared with your household or shown again after saving."
        value={inputs.openai}
        isSecret
        configured={Boolean(openAi?.configured)}
        badgeText={
          openAi?.configured ? openAi.maskedPreview || "Saved" : "Not set"
        }
        busy={busyProvider === "openai"}
        icon={<Cloud size={15} color={colors.primary} />}
        feedback={feedback.openai}
        onChangeText={(value) => setInputs((prev) => ({ ...prev, openai: value }))}
        onSave={() => void handleSave("openai")}
        onTest={() => void handleTest("openai")}
        onRemove={() => handleRemove("openai")}
      />

      <AiCredentialProviderRow
        title="Google Gemini API Key"
        placeholder={
          gemini?.configured ? "Enter a new key to replace..." : "AIza..."
        }
        helper="Use your own Gemini API key for Gemini chat and receipt photo scanning."
        value={inputs.gemini}
        isSecret
        configured={Boolean(gemini?.configured)}
        badgeText={
          gemini?.configured ? gemini.maskedPreview || "Saved" : "Not set"
        }
        busy={busyProvider === "gemini"}
        icon={<Sparkles size={15} color={colors.primary} />}
        feedback={feedback.gemini}
        onChangeText={(value) => setInputs((prev) => ({ ...prev, gemini: value }))}
        onSave={() => void handleSave("gemini")}
        onTest={() => void handleTest("gemini")}
        onRemove={() => handleRemove("gemini")}
      />

      <AiCredentialProviderRow
        title="Personal Ollama URL"
        placeholder={
          ollama?.baseUrl || "http://192.168.1.50:11434 or https://..."
        }
        helper="Home Wi-Fi IPs connect directly from your phone. Public servers must use https://."
        value={inputs.ollama}
        isSecret={false}
        configured={Boolean(ollama?.configured)}
        badgeText={
          ollama?.configured
            ? ollama.connectionMode === "direct_lan"
              ? "Direct Home Wi-Fi"
              : "Encrypted HTTPS"
            : "Not set"
        }
        busy={busyProvider === "ollama"}
        icon={<Wifi size={15} color={colors.primary} />}
        feedback={feedback.ollama}
        onChangeText={(value) => setInputs((prev) => ({ ...prev, ollama: value }))}
        onSave={() => void handleSave("ollama")}
        onTest={() => void handleTest("ollama")}
        onRemove={() => handleRemove("ollama")}
      />
    </AppCard>
  );
};

const styles = StyleSheet.create({
  card: { marginBottom: 16 },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  inlineRow: { flexDirection: "row", alignItems: "center", flexShrink: 1 },
  refreshBtn: {
    width: 44,
    height: 44,
    alignItems: "center",
    justifyContent: "center",
  },
  roleBanner: { borderWidth: 1, padding: 10 },
});
