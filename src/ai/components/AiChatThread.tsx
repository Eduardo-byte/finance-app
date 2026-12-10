import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  View,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  LayoutChangeEvent,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../../theme";
import { useSettingsStore } from "../../store/useSettingsStore";
import { useFinanceRefreshStore } from "../../store/useFinanceRefreshStore";
import {
  AiChatService,
  type ScanReceiptResponsePayload,
} from "../services/aiChat";
import { discoverDirectLanOllamaModels } from "../services/aiCredentials";
import { buildOnDeviceModelOptions } from "../services/localAi";
import { LocalAiModuleService } from "../services/localAiModule";
import { assembleChatModelOptions } from "../utils/aiModelDiscovery";
import {
  computeAndroidKeyboardLift,
  useKeyboardHeight,
} from "../../hooks/useKeyboardHeight";
import {
  AiActionDraft,
  AiModelOption,
  DEFAULT_MODELS,
  Message,
} from "../types/ai";
import { AppText } from "../../components/ui/AppText";
import { ModelSelectorBar } from "./ModelSelectorBar";
import { AiMessageBubble } from "./AiMessageBubble";
import { AiChatInputDock } from "./AiChatInputDock";
import { ReceiptScannerModal } from "./ReceiptScannerModal";
import {
  createWelcomeMessage,
  formatAiChatErrorMessage,
  resolveAssistantReply,
} from "../utils/chatResponseGuard";

interface AiChatThreadProps {
  initialPrompt?: string;
  resetSignal?: number;
  keyboardVerticalOffset?: number;
  parentHandlesBottomInset?: boolean;
  onActiveModelChange?: (model: AiModelOption) => void;
}

export const AiChatThread = ({
  initialPrompt,
  resetSignal = 0,
  keyboardVerticalOffset = 100,
  parentHandlesBottomInset = false,
  onActiveModelChange,
}: AiChatThreadProps) => {
  const { colors, spacing } = useAppTheme();
  const insets = useSafeAreaInsets();
  const aiProviderOrder = useSettingsStore((s) => s.aiProviderOrder);
  const aiLocalOnly = useSettingsStore((s) => s.aiLocalOnly);
  const aiTierModels = useSettingsStore((s) => s.aiTierModels);
  const personalOllamaLanUrl = useSettingsStore((s) => s.personalOllamaLanUrl);
  const selectedAiModelId = useSettingsStore((s) => s.selectedAiModelId);
  const setSelectedAiModelId = useSettingsStore((s) => s.setSelectedAiModelId);
  const triggerRefresh = useFinanceRefreshStore((s) => s.triggerRefresh);

  const [models, setModels] = useState<AiModelOption[]>(DEFAULT_MODELS);
  const [messages, setMessages] = useState<Message[]>([createWelcomeMessage()]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isReceiptModalVisible, setIsReceiptModalVisible] = useState(false);
  const [layoutHeight, setLayoutHeight] = useState(0);

  const baseLayoutHeightRef = useRef(0);
  const flatListRef = useRef<FlatList<Message>>(null);
  const triggeredInitialRef = useRef<string | null>(null);
  const isSubmittingRef = useRef(false);
  const msgCounterRef = useRef(0);
  const { keyboardHeight, isKeyboardVisible } = useKeyboardHeight();

  const handleContainerLayout = useCallback(
    (event: LayoutChangeEvent) => {
      if (Platform.OS !== "android") return;
      const nextHeight = event.nativeEvent.layout.height;
      if (!Number.isFinite(nextHeight) || nextHeight <= 0) return;
      if (!isKeyboardVisible) {
        baseLayoutHeightRef.current = nextHeight;
      }
      setLayoutHeight(nextHeight);
    },
    [isKeyboardVisible],
  );

  const androidKeyboardLift =
    Platform.OS === "android"
      ? computeAndroidKeyboardLift({
          keyboardHeight,
          baseLayoutHeight: baseLayoutHeightRef.current,
          currentLayoutHeight: layoutHeight,
          bottomInset: insets.bottom,
          parentHandlesBottomInset,
        })
      : 0;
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
      const [serverResult, capabilitiesResult, lanResult] =
        await Promise.allSettled([
          AiChatService.getModels(),
          LocalAiModuleService.getCapabilities(),
          personalOllamaLanUrl
            ? discoverDirectLanOllamaModels(personalOllamaLanUrl)
            : Promise.resolve(null),
        ]);

      if (!active) return;

      const serverModels =
        serverResult.status === "fulfilled" ? serverResult.value?.models : null;
      const capabilities =
        capabilitiesResult.status === "fulfilled"
          ? capabilitiesResult.value
          : null;
      const lanDiscovery =
        lanResult.status === "fulfilled" ? lanResult.value : null;

      setModels(
        assembleChatModelOptions({
          serverModels,
          phoneModels: buildOnDeviceModelOptions(capabilities),
          lanDiscovery,
        }),
      );
    };

    void loadModels();

    return () => {
      active = false;
    };
  }, [personalOllamaLanUrl]);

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
  }, [messages, isLoading, isKeyboardVisible]);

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
          personalOllamaLanUrl,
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
    [
      selectedModel,
      aiProviderOrder,
      aiLocalOnly,
      aiTierModels,
      personalOllamaLanUrl,
      nextMsgId,
    ],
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

  const chatContent = (
    <>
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

      <AiChatInputDock
        value={inputText}
        onChangeText={setInputText}
        onSend={handleSend}
        onOpenReceiptScanner={() => setIsReceiptModalVisible(true)}
        isLoading={isLoading}
        needsBottomInsetGuard={
          Platform.OS === "android" &&
          isKeyboardVisible &&
          androidKeyboardLift === 0
        }
      />
    </>
  );

  return (
    <View onLayout={handleContainerLayout} style={styles.container}>
      <ModelSelectorBar
        models={models}
        selectedModelId={selectedModel.id}
        onSelectModel={(model) => void setSelectedAiModelId(model.id)}
      />

      {Platform.OS === "ios" ? (
        <KeyboardAvoidingView
          style={styles.container}
          behavior="padding"
          keyboardVerticalOffset={keyboardVerticalOffset}
        >
          {chatContent}
        </KeyboardAvoidingView>
      ) : (
        <View
          style={[
            styles.container,
            androidKeyboardLift > 0
              ? { paddingBottom: androidKeyboardLift }
              : undefined,
          ]}
        >
          {chatContent}
        </View>
      )}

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
});
