import React, { useState, useRef, useEffect } from "react";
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
  SafeAreaView,
  ScrollView,
} from "react-native";
import {
  Send,
  Trash2,
  Sparkles,
  Bot,
  User,
  ArrowLeftRight,
  FolderPlus,
} from "lucide-react-native";

import { useAppTheme } from "../../theme";
import { AiChatService } from "../services/aiChat";
import { MODELS, Message, TransactionDraft } from "../types/ai";

// UI Components
import { TransactionDraftCard } from "../components/TransactionDraftCard";
import { AccountDraftCard } from "../components/AccountDraftCard";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { AppBadge } from "../../components/ui/AppBadge";
import { AmountText } from "../../components/ui/AmountText";

export const AiChatScreen = () => {
  const { colors, spacing, radius } = useAppTheme();
  const [selectedModel, setSelectedModel] = useState(MODELS[0]);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        '👋 Hello! I am your AI Financial Copilot. I can help you monitor your finances, analyze your spending, and track items offline in real-time!\n\nTry asking me:\n• *"What is my balance?"*\n• *"Add an expense of $10 for a coffee today"* \n• *"Create an expense category named Gym"*',
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  // Auto-scroll to end when messages change
  useEffect(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 150);
  }, [messages, isLoading]);

  const sendChatMessage = async (text: string) => {
    setIsLoading(true);
    try {
      // Build simple conversation history
      const history = messages
        .slice(-10) // Limit to last 10 messages for token efficiency
        .filter((m) => m.id !== "welcome")
        .map((m) => ({
          role: m.role,
          content: m.content,
        }));

      const result = await AiChatService.chat({
        message: text,
        history,
        provider: selectedModel.provider,
        model: selectedModel.model,
      } as any);

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: result.reply,
        actionExecuted: result.actionExecuted,
        draft: result.draft,
        choices: result.choices,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (error: any) {
      console.error("Error sending chat to AI:", error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "system",
        content: `⚠️ Error: Could not connect to AI Copilot. Please check if your local Supabase edge function and Ollama server are running.`,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text || isLoading) return;

    setInputText("");
    const userMsgId = Date.now().toString();
    const userMsg: Message = {
      id: userMsgId,
      role: "user",
      content: text,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    await sendChatMessage(text);
  };

  const handleSendChoice = async (value: string) => {
    if (isLoading) return;
    const userMsgId = Date.now().toString();
    const userMsg: Message = {
      id: userMsgId,
      role: "user",
      content: value,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMsg]);
    await sendChatMessage(value);
  };

  const handleConfirmDraft = async (
    messageId: string,
    updatedDraft: any
  ) => {
    try {
      const confirmedData = await AiChatService.confirmAction(updatedDraft);

      // Update message state: Remove draft and show completion receipt
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId
            ? {
              ...msg,
              draft: undefined,
              actionExecuted: {
                type: updatedDraft.type || "create_transaction",
                data: confirmedData,
              },
            }
            : msg
        )
      );
    } catch (error) {
      console.error("Error confirming AI draft:", error);
      Alert.alert(
        "Error",
        "Could not confirm the transaction. Please try again."
      );
    }
  };

  const handleRejectDraft = (messageId: string) => {
    setMessages((prev) =>
      prev.map((msg) =>
        msg.id === messageId ? { ...msg, draft: undefined } : msg
      )
    );
  };

  const handleClearChat = () => {
    Alert.alert(
      "Clear Conversation",
      "Are you sure you want to clear this conversation history? Local database transactions will remain safe.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => {
            setMessages([
              {
                id: "welcome",
                role: "assistant",
                content:
                  "👋 Conversation cleared. Ask me anything to begin again!",
                timestamp: new Date(),
              },
            ]);
          },
        },
      ],
    );
  };

  const renderActionReceipt = (action: any) => {
    if (!action) return null;
    const { type, data } = action;

    if (type === "create_transaction" && data) {
      return (
        <AppCard
          variant="elevated"
          style={[styles.receiptCard, { borderColor: colors.success }]}
        >
          <View style={styles.receiptHeader}>
            <ArrowLeftRight size={14} color={colors.success} />
            <AppText
              variant="caption"
              weight="bold"
              color="success"
              style={{ marginLeft: spacing.xs, textTransform: "uppercase" }}
            >
              Transaction Logged via AI
            </AppText>
          </View>
          <View style={styles.receiptRow}>
            <AppText variant="body" weight="semibold" style={{ flex: 1 }}>
              {data.note || "Logged Expense"}
            </AppText>
            <AmountText
              value={data.amount}
              type={data.type}
              variant="body"
              weight="bold"
            />
          </View>
          <View
            style={[styles.receiptFooter, { borderTopColor: colors.border }]}
          >
            <AppText variant="caption" color="textSecondary">
              📅 {new Date(data.date).toLocaleDateString()}
            </AppText>
            <AppBadge label="Success" variant="success" />
          </View>
        </AppCard>
      );
    }

    if (type === "create_category" && data) {
      return (
        <AppCard
          variant="elevated"
          style={[styles.receiptCard, { borderColor: colors.primary }]}
        >
          <View style={styles.receiptHeader}>
            <FolderPlus size={14} color={colors.primary} />
            <AppText
              variant="caption"
              weight="bold"
              color="primary"
              style={{ marginLeft: spacing.xs, textTransform: "uppercase" }}
            >
              New Category Created via AI
            </AppText>
          </View>
          <View style={styles.receiptRow}>
            <AppText variant="body" weight="bold" style={{ flex: 1 }}>
              📂 {data.name}
            </AppText>
            <AppBadge
              label={data.type === "income" ? "Income" : "Expense"}
              variant="neutral"
            />
          </View>
          <View
            style={[styles.receiptFooter, { borderTopColor: colors.border }]}
          >
            <AppText variant="caption" color="textSecondary">
              Action completed offline
            </AppText>
            <AppBadge label="Active" variant="success" />
          </View>
        </AppCard>
      );
    }

    if (type === "create_account" && data) {
      return (
        <AppCard
          variant="elevated"
          style={[styles.receiptCard, { borderColor: colors.success }]}
        >
          <View style={styles.receiptHeader}>
            <FolderPlus size={14} color={colors.success} />
            <AppText
              variant="caption"
              weight="bold"
              color="success"
              style={{ marginLeft: spacing.xs, textTransform: "uppercase" }}
            >
              New Account Created via AI
            </AppText>
          </View>
          <View style={styles.receiptRow}>
            <AppText variant="body" weight="semibold" style={{ flex: 1 }}>
              🏦 {data.name}
            </AppText>
            <AppBadge
              label={`${data.type} - £${data.balance}`}
              variant="success"
            />
          </View>
          <View
            style={[styles.receiptFooter, { borderTopColor: colors.border }]}
          >
            <AppText variant="caption" color="textSecondary">
              Action completed offline
            </AppText>
            <AppBadge label="Success" variant="success" />
          </View>
        </AppCard>
      );
    }

    return null;
  };

  const renderMessageItem = ({ item }: { item: Message }) => {
    const isUser = item.role === "user";
    const isSystem = item.role === "system";

    if (isSystem) {
      return (
        <View style={styles.systemContainer}>
          <AppCard
            variant="muted"
            style={[
              styles.systemCard,
              { backgroundColor: "#FEE2E2", borderColor: "#FCA5A5" },
            ]}
          >
            <AppText
              variant="caption"
              style={{ color: "#991B1B", lineHeight: 18 }}
            >
              {item.content}
            </AppText>
          </AppCard>
        </View>
      );
    }

    return (
      <View
        style={[
          styles.messageContainer,
          isUser ? styles.userContainer : styles.assistantContainer,
        ]}
      >
        {!isUser && (
          <View
            style={[
              styles.avatar,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Bot size={16} color={colors.primary} />
          </View>
        )}

        <View
          style={[
            styles.bubbleWrapper,
            isUser ? styles.userWrapper : styles.assistantWrapper,
          ]}
        >
          <AppCard
            variant={isUser ? "elevated" : "default"}
            style={[
              styles.bubble,
              isUser
                ? {
                  backgroundColor: colors.primary,
                  borderColor: colors.primary,
                }
                : {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
            ]}
          >
            <AppText
              variant="body"
              style={[
                isUser ? { color: "#ffffff" } : { color: colors.textPrimary },
                { lineHeight: 22 },
              ]}
            >
              {item.content}
            </AppText>
          </AppCard>

          {item.actionExecuted && renderActionReceipt(item.actionExecuted)}

          {item.draft && (
            item.draft.type === "create_account" ? (
              <AccountDraftCard
                draft={item.draft}
                onConfirm={(updatedDraft) =>
                  handleConfirmDraft(item.id, updatedDraft)
                }
                onCancel={() => handleRejectDraft(item.id)}
              />
            ) : (
              <TransactionDraftCard
                draft={item.draft}
                onConfirm={(updatedDraft) =>
                  handleConfirmDraft(item.id, updatedDraft)
                }
                onCancel={() => handleRejectDraft(item.id)}
              />
            )
          )}

          {item.choices && item.choices.length > 0 && (
            <View style={styles.choicesContainer}>
              {item.choices.map((choice, idx) => (
                <TouchableOpacity
                  key={idx}
                  style={[
                    styles.choiceButton,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.primary,
                    },
                  ]}
                  onPress={() => handleSendChoice(choice.value)}
                >
                  <AppText variant="caption" weight="bold" color="primary">
                    {choice.text}
                  </AppText>
                </TouchableOpacity>
              ))}
            </View>
          )}

          <AppText
            variant="caption"
            color="textSecondary"
            style={styles.timestamp}
          >
            {item.timestamp.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </AppText>
        </View>

        {isUser && (
          <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
            <User size={16} color="#ffffff" />
          </View>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
    >
      {/* Custom Screen Header */}
      <View
        style={[
          styles.header,
          {
            borderBottomColor: colors.border,
            padding: spacing.md,
            backgroundColor: colors.surface,
          },
        ]}
      >
        <View style={styles.headerTitleRow}>
          <Sparkles
            size={20}
            color={colors.primary}
            style={{ marginRight: spacing.sm }}
          />
          <View>
            <AppText variant="cardTitle" weight="bold">
              AI Copilot Cockpit
            </AppText>
            <AppText variant="caption" color="textSecondary">
              Active Model: {selectedModel.name}
            </AppText>
          </View>
        </View>
        <TouchableOpacity onPress={handleClearChat} style={styles.clearBtn}>
          <Trash2 size={18} color={colors.danger} />
        </TouchableOpacity>
      </View>

      {/* Model Selector Bar */}
      <View
        style={[
          styles.modelSelectorContainer,
          { borderBottomColor: colors.border, backgroundColor: colors.surface },
        ]}
      >
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.modelSelectorScroll}
        >
          {MODELS.map((item) => {
            const isSelected = selectedModel.id === item.id;
            return (
              <TouchableOpacity
                key={item.id}
                style={[
                  styles.modelChip,
                  {
                    backgroundColor: isSelected
                      ? colors.primary
                      : colors.surfaceMuted,
                    borderColor: isSelected ? colors.primary : colors.border,
                  },
                ]}
                onPress={() => setSelectedModel(item)}
                activeOpacity={0.8}
              >
                <AppText style={{ marginRight: 4 }}>{item.icon}</AppText>
                <AppText
                  variant="caption"
                  weight={isSelected ? "bold" : "medium"}
                  style={{
                    color: isSelected ? "#ffffff" : colors.textSecondary,
                  }}
                >
                  {item.name}
                </AppText>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "padding"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 110 : 110}
      >
        {/* Message List */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessageItem}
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
                  {selectedModel.name} is analyzing and executing...
                </AppText>
              </View>
            ) : null
          }
        />

        {/* Chat Input Dock */}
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
          <TextInput
            value={inputText}
            onChangeText={setInputText}
            placeholder="Ask Gemma anything about your finance..."
            placeholderTextColor={colors.textSecondary}
            style={[
              styles.input,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.textPrimary,
                borderRadius: radius.lg,
                paddingHorizontal: spacing.md,
                paddingTop: spacing.sm,
                paddingBottom: spacing.sm,
              },
            ]}
            multiline={true}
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
                marginBottom: spacing.xs, // Push button slightly off the bottom margin
              },
            ]}
          >
            <Send size={18} color={colors.background} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
  },
  clearBtn: {
    padding: 6,
  },
  chatList: {
    flexGrow: 1,
  },
  messageContainer: {
    flexDirection: "row",
    marginBottom: 16,
    alignItems: "flex-start",
  },
  userContainer: {
    justifyContent: "flex-end",
  },
  assistantContainer: {
    justifyContent: "flex-start",
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  bubbleWrapper: {
    maxWidth: "80%",
    marginHorizontal: 8,
  },
  userWrapper: {
    alignItems: "flex-end",
  },
  assistantWrapper: {
    alignItems: "flex-start",
  },
  bubble: {
    padding: 12,
    borderWidth: 1,
  },
  timestamp: {
    fontSize: 10,
    marginTop: 4,
  },
  systemContainer: {
    alignItems: "center",
    marginVertical: 12,
    width: "100%",
  },
  systemCard: {
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 16,
    maxWidth: "90%",
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginVertical: 12,
  },
  inputDock: {
    flexDirection: "row",
    alignItems: "flex-end", // Align send button to bottom right corner
    borderTopWidth: 1,
    paddingBottom: Platform.OS === "ios" ? 16 : 12, // Match modal's exact proven padding rules
  },
  input: {
    flex: 1,
    minHeight: 50,
    maxHeight: 120, // Grows dynamically up to 120px
    borderWidth: 1,
    fontSize: 15,
  },
  sendBtn: {
    width: 48,
    height: 48,
    marginLeft: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  modelSelectorContainer: {
    borderBottomWidth: 1,
    paddingVertical: 8,
  },
  modelSelectorScroll: {
    paddingHorizontal: 12,
    alignItems: "center",
    flexDirection: "row",
  },
  modelChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    marginRight: 8,
  },
  receiptCard: {
    borderLeftWidth: 4,
    padding: 12,
    marginTop: 8,
    minWidth: 220,
  },
  receiptHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 6,
  },
  receiptRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  receiptFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    paddingTop: 6,
    marginTop: 4,
  },
  choicesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  choiceButton: {
    borderWidth: 1.5,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
});
