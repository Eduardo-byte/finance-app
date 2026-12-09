import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { Camera, Send } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { useSettingsStore } from "../../store/useSettingsStore";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import {
  AiChatService,
  type ScanReceiptResponsePayload,
} from "../services/aiChat";
import { buildOnDeviceModelOptions } from "../services/localAi";
import { LocalAiModuleService } from "../services/localAiModule";
import {
  AiActionDraft,
  AiChoiceOption,
  AiModelOption,
  DEFAULT_MODELS,
  Message,
} from "../types/ai";
import { AppText } from "../../components/ui/AppText";
import { ModelSelectorBar } from "./ModelSelectorBar";
import { AiMessageBubble } from "./AiMessageBubble";
import { ReceiptScannerModal } from "./ReceiptScannerModal";
import {
  formatAiChatErrorMessage,
  resolveAssistantReply,
} from "../utils/chatResponseGuard";

const STARTER_PROMPTS: AiChoiceOption[] = [
  { text: "Safe to Spend today", value: "What is my Safe to Spend today?" },
  { text: "Create a budget", value: "Help me create a monthly budget" },
  { text: "Check my debts", value: "Show my debts and upcoming deadlines" },
  {
    text: "Simulate £1,200 sofa",
    value: "Simulate buying a £1,200 sofa over 12 months at 0%",
  },
];

function createWelcomeMessage(): Message {
  return {
    id: "welcome",
    role: "assistant",
    content:
      "Hello! I can check your live GBP balances, run deterministic forecasts or What-If simulations, and prepare drafts for any action you can do on the dashboard — budgets, transactions, accounts, debts, savings, bills, and alerts.",
    nextSteps: STARTER_PROMPTS,
    timestamp: new Date(),
  };
}

interface AiChatThreadProps {
  initialPrompt?: string;
  resetSignal?: number;
  keyboardVerticalOffset?: number;
  onActiveModelChange?: (model: AiModelOption) => void;
}

export const AiChatThread = ({
  initialPrompt,
  resetSignal = 0,
  keyboardVerticalOffset = 100,
  onActiveModelChange,
}: AiChatThreadProps) => {
  const { colors, spacing, radius } = useAppTheme();
  const aiProviderOrder = useSettingsStore((s) => s.aiProviderOrder);
  const aiLocalOnly = useSettingsStore((s) => s.aiLocalOnly);
  const aiTierModels = useSettingsStore((s) => s.aiTierModels);
  const selectedAiModelId = useSettingsStore((s) => s.selectedAiModelId);
  const setSelectedAiModelId = useSettingsStore((s) => s.setSelectedAiModelId);
  const triggerRefresh = useFinanceRefreshStore((s) => s.triggerRefresh);

  const [models, setModels] = useState<AiModelOption[]>(DEFAULT_MODELS);
  const [messages, setMessages] = useState<Message[]>([createWelcomeMessage()]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isReceiptModalVisible, setIsReceiptModalVisible] = useState(false);

  const flatListRef = useRef<FlatList<Message>>(null);
  const triggeredInitialRef = useRef<string | null>(null);
  const isSubmittingRef = useRef(false);
  const msgCounterRef = useRef(0);
  const nextMsgId = useCallback((suffix: string) => {
    msgCounterRef.current += 1;
    return `${Date.now()}-${msgCounterRef.current}-${suffix}`;
  }, []);

  const selectedModel =
    models.find((m) => m.id === selectedAiModelId) ||
    models[0] ||
    DEFAULT_MODELS[0];

  useEffect(() => {
    onActiveModelChange?.(selectedModel);
  }, [selectedModel, onActiveModelChange]);

  useEffect(() => {
    let active = true;

    const loadModels = async () => {
      const [serverResult, capabilitiesResult] = await Promise.allSettled([
        AiChatService.getModels(),
        LocalAiModuleService.getCapabilities(),
      ]);

      if (!active) return;

      const serverModels =
        serverResult.status === "fulfilled" &&
        Array.isArray(serverResult.value?.models) &&
        serverResult.value.models.length > 0
          ? serverResult.value.models
          : DEFAULT_MODELS;

      const capabilities =
        capabilitiesResult.status === "fulfilled"
          ? capabilitiesResult.value
          : null;
      const phoneModels = buildOnDeviceModelOptions(capabilities);

      const autoOption =
        serverModels.find((m) => m.id === "auto") || DEFAULT_MODELS[0];
      const remainingServer = serverModels.filter(
        (m) => m.id !== "auto" && m.provider !== "on_device",
      );

      setModels([autoOption, ...phoneModels, ...remainingServer]);
    };

    void loadModels();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (resetSignal > 0) {
      triggeredInitialRef.current = null;
      setMessages([createWelcomeMessage()]);
      setInputText("");
    }
  }, [resetSignal]);

  useEffect(() => {
    const timer = setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 120);
    return () => clearTimeout(timer);
  }, [messages, isLoading]);

  const sendChatMessage = useCallback(
    async (text: string, baseMessages: Message[]) => {
      isSubmittingRef.current = true;
      setIsLoading(true);
      try {
        const history = baseMessages
          .slice(-10)
          .filter((m) => m.id !== "welcome" && m.role !== "system")
          .map((m) => ({
            role: m.role,
            content: m.receipt?.summary
              ? `${m.content}\n[Confirmed: ${m.receipt.summary}]`
              : m.content,
          }));

        const result = await AiChatService.chat({
          message: text,
          history,
          provider: selectedModel.provider,
          model: selectedModel.model,
          providerOrder:
            selectedModel.provider === "auto" ? aiProviderOrder : undefined,
          aiLocalOnly,
          aiTierModels,
        });

        const assistantMsg: Message = {
          id: nextMsgId("ai"),
          role: "assistant",
          content: resolveAssistantReply(result.reply),
          draft: result.draft || null,
          choices: result.choices || null,
          nextSteps: result.nextSteps || null,
          providerUsed: result.providerUsed,
          modelUsed: result.modelUsed,
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, assistantMsg]);
      } catch (error) {
        console.warn("AI chat request returned an error:", error);
        setMessages((prev) => [
          ...prev,
          {
            id: nextMsgId("err"),
            role: "system",
            content: formatAiChatErrorMessage(error),
            timestamp: new Date(),
          },
        ]);
      } finally {
        isSubmittingRef.current = false;
        setIsLoading(false);
      }
    },
    [selectedModel, aiProviderOrder, aiLocalOnly, aiTierModels, nextMsgId],
  );

  useEffect(() => {
    if (initialPrompt && triggeredInitialRef.current !== initialPrompt) {
      triggeredInitialRef.current = initialPrompt;
      const welcome = createWelcomeMessage();
      const userPrompt = `Analyze this insight and tell me practical next steps: "${initialPrompt}"`;
      const userMsg: Message = {
        id: nextMsgId("init"),
        role: "user",
        content: userPrompt,
        timestamp: new Date(),
      };
      setMessages([welcome, userMsg]);
      void sendChatMessage(userPrompt, [welcome]);
    }
  }, [initialPrompt, sendChatMessage, nextMsgId]);

  const submitPrompt = useCallback(
    async (rawText: string) => {
      const text = rawText.trim();
      if (!text || isSubmittingRef.current || isLoading) return;
      isSubmittingRef.current = true;

      const userMsg: Message = {
        id: nextMsgId("user"),
        role: "user",
        content: text,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMsg]);
      await sendChatMessage(text, messages);
    },
    [isLoading, messages, sendChatMessage, nextMsgId],
  );

  const handleSend = () => {
    const text = inputText.trim();
    if (!text || isSubmittingRef.current || isLoading) return;
    setInputText("");
    void submitPrompt(text);
  };

  const handleConfirmDraft = async (
    messageId: string,
    updatedDraft: AiActionDraft,
  ) => {
    try {
      const receipt = await AiChatService.confirmAction(updatedDraft);
      triggerRefresh(receipt.domain);

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId
            ? {
                ...msg,
                draft: null,
                choices: null,
                receipt,
                nextSteps:
                  receipt.nextSteps && receipt.nextSteps.length > 0
                    ? receipt.nextSteps
                    : msg.nextSteps,
              }
            : msg,
        ),
      );
    } catch (error) {
      console.error("Error confirming AI draft:", error);
      const cleanMessage =
        error instanceof Error && error.message.trim().length > 0
          ? error.message.trim()
          : "Please check the details and try confirming again.";
      Alert.alert("Could not save change", cleanMessage);
    }
  };

  const handleScannedReceiptInChat = useCallback(
    (result: ScanReceiptResponsePayload) => {
      const userMsg: Message = {
        id: nextMsgId("receipt-user"),
        role: "user",
        content: `Scanned receipt: ${result.extraction.merchant} (£${result.extraction.amount.toFixed(2)})`,
        timestamp: new Date(),
      };
      const assistantMsg: Message = {
        id: nextMsgId("receipt-ai"),
        role: "assistant",
        content: resolveAssistantReply(result.reply),
        draft: result.draft || null,
        choices: null,
        nextSteps: null,
        providerUsed: result.providerUsed,
        modelUsed: result.modelUsed,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, userMsg, assistantMsg]);
    },
    [nextMsgId],
  );

  const handleRejectDraft = (messageId: string) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId
          ? {
              ...msg,
              draft: null,
              choices: null,
              nextSteps: [
                { text: "Try again", value: "Let's change the details" },
                {
                  text: "Safe to Spend",
                  value: "What is my Safe to Spend today?",
                },
              ],
            }
          : msg,
      ),
    );
  };

  return (
    <View style={styles.container}>
      <ModelSelectorBar
        models={models}
        selectedModelId={selectedModel.id}
        onSelectModel={(model) => void setSelectedAiModelId(model.id)}
      />

      <KeyboardAvoidingView
        style={styles.container}
        behavior="padding"
        keyboardVerticalOffset={keyboardVerticalOffset}
      >
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={({ item }) => (
            <AiMessageBubble
              item={item}
              isLoading={isLoading}
              onSelectPrompt={(val) => void submitPrompt(val)}
              onConfirmDraft={handleConfirmDraft}
              onRejectDraft={handleRejectDraft}
            />
          )}
          keyExtractor={(item) => item.id}
          contentContainerStyle={[styles.chatList, { padding: spacing.md }]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          ListFooterComponent={
            isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={colors.primary} />
                <AppText
                  variant="caption"
                  color="textSecondary"
                  style={{ marginLeft: spacing.xs }}
                >
                  {selectedModel.name} is thinking...
                </AppText>
              </View>
            ) : null
          }
        />

        <View
          style={[
            styles.inputDock,
            {
              borderTopColor: colors.border,
              padding: spacing.md,
              backgroundColor: colors.surface,
            },
          ]}
        >
          <TouchableOpacity
            onPress={() => setIsReceiptModalVisible(true)}
            disabled={isLoading}
            style={[
              styles.cameraBtn,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                borderRadius: radius.full,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Scan receipt photo"
          >
            <Camera size={18} color={colors.primary} />
          </TouchableOpacity>
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask about your money, create a budget, or run a simulation..."
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.textPrimary,
                borderRadius: radius.lg,
                paddingHorizontal: spacing.md,
                paddingVertical: spacing.sm,
              },
            ]}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            onPress={handleSend}
            disabled={!inputText.trim() || isLoading}
            style={[
              styles.sendBtn,
              {
                backgroundColor:
                  inputText.trim() && !isLoading
                    ? colors.primary
                    : colors.border,
                borderRadius: radius.full,
              },
            ]}
            accessibilityRole="button"
            accessibilityLabel="Send message"
          >
            <Send size={18} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>

      <ReceiptScannerModal
        visible={isReceiptModalVisible}
        mode="chat"
        selectedProvider={selectedModel.provider}
        selectedModel={selectedModel.model}
        onClose={() => setIsReceiptModalVisible(false)}
        onScannedInChat={handleScannedReceiptInChat}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  chatList: { flexGrow: 1 },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 12,
  },
  inputDock: {
    flexDirection: "row",
    alignItems: "flex-end",
    borderTopWidth: 1,
    paddingBottom: Platform.OS === "ios" ? 16 : 12,
  },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    borderWidth: 1,
    fontSize: 15,
  },
  sendBtn: {
    width: 46,
    height: 46,
    marginLeft: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraBtn: {
    width: 44,
    height: 44,
    marginRight: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
