import React from "react";
import { View, StyleSheet, TouchableOpacity } from "react-native";
import { Bot, User } from "lucide-react-native";
import { useAppTheme } from "../../theme";
import { AppCard } from "../../components/ui/AppCard";
import { AppText } from "../../components/ui/AppText";
import { AiActionDraft, AiChoiceOption, Message } from "../types/ai";
import { TransactionDraftCard } from "./TransactionDraftCard";
import { AccountDraftCard } from "./AccountDraftCard";
import { UniversalActionDraftCard } from "./UniversalActionDraftCard";
import { ActionReceiptCard } from "./ActionReceiptCard";
import { dedupeChatPills } from "../utils/pillDedupe";

interface AiMessageBubbleProps {
  item: Message;
  isLoading: boolean;
  onSelectPrompt: (value: string) => void;
  onConfirmDraft: (messageId: string, updatedDraft: AiActionDraft) => Promise<void>;
  onRejectDraft: (messageId: string) => void;
}

export const AiMessageBubble = ({
  item,
  isLoading,
  onSelectPrompt,
  onConfirmDraft,
  onRejectDraft,
}: AiMessageBubbleProps) => {
  const { colors } = useAppTheme();
  const isUser = item.role === "user";

  if (item.role === "system") {
    return (
      <View style={styles.systemContainer}>
        <AppCard
          variant="muted"
          style={[
            styles.systemCard,
            { backgroundColor: "#FEE2E2", borderColor: "#FCA5A5" },
          ]}
        >
          <AppText variant="caption" style={{ color: "#991B1B", lineHeight: 18 }}>
            {item.content}
          </AppText>
        </AppCard>
      </View>
    );
  }

  const renderDraftCard = () => {
    if (!item.draft) return null;
    const actionType = item.draft.actionType || item.draft.type;

    if (actionType === "create_account") {
      return (
        <AccountDraftCard
          draft={item.draft}
          onConfirm={(updated) => onConfirmDraft(item.id, updated)}
          onCancel={() => onRejectDraft(item.id)}
        />
      );
    }

    if (
      actionType === "create_transaction" ||
      (!item.draft.actionType && typeof item.draft.amount === "number")
    ) {
      return (
        <TransactionDraftCard
          draft={item.draft}
          onConfirm={(updated) => onConfirmDraft(item.id, updated)}
          onCancel={() => onRejectDraft(item.id)}
        />
      );
    }

    return (
      <UniversalActionDraftCard
        draft={item.draft}
        onConfirm={(updated) => onConfirmDraft(item.id, updated)}
        onCancel={() => onRejectDraft(item.id)}
      />
    );
  };

  const renderPills = (
    items: AiChoiceOption[] | null | undefined,
    variant: "choice" | "nextStep",
  ) => {
    if (!items || items.length === 0) return null;
    return (
      <View style={styles.pillsContainer}>
        {items.map((option, idx) => (
          <TouchableOpacity
            key={`${variant}-${idx}-${option.text}`}
            disabled={isLoading}
            onPress={() => onSelectPrompt(option.value)}
            style={[
              styles.pillButton,
              {
                backgroundColor:
                  variant === "choice" ? colors.surface : colors.surfaceMuted,
                borderColor:
                  variant === "choice" ? colors.primary : colors.border,
              },
            ]}
          >
            <AppText
              variant="caption"
              weight={variant === "choice" ? "bold" : "semibold"}
              color={variant === "choice" ? "primary" : "textPrimary"}
            >
              {option.text}
            </AppText>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const { choices: uniqueChoices, nextSteps: uniqueNextSteps } =
    dedupeChatPills(item.choices, item.nextSteps, Boolean(item.draft));

  return (
    <View
      style={[
        styles.messageContainer,
        isUser ? styles.userContainer : styles.assistantContainer,
      ]}
    >
      {!isUser ? (
        <View
          style={[
            styles.avatar,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Bot size={16} color={colors.primary} />
        </View>
      ) : null}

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
              ? { backgroundColor: colors.primary, borderColor: colors.primary }
              : { backgroundColor: colors.surface, borderColor: colors.border },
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

        {item.receipt ? <ActionReceiptCard receipt={item.receipt} /> : null}
        {renderDraftCard()}
        {renderPills(uniqueChoices, "choice")}
        {renderPills(uniqueNextSteps, "nextStep")}

        <AppText variant="caption" color="textSecondary" style={styles.timestamp}>
          {item.timestamp.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
          {!isUser && item.modelUsed ? ` · ${item.modelUsed}` : ""}
        </AppText>
      </View>

      {isUser ? (
        <View style={[styles.avatar, { backgroundColor: colors.primary }]}>
          <User size={16} color="#ffffff" />
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  messageContainer: {
    flexDirection: "row",
    marginBottom: 14,
    alignItems: "flex-start",
  },
  userContainer: { justifyContent: "flex-end" },
  assistantContainer: { justifyContent: "flex-start" },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  bubbleWrapper: { maxWidth: "82%", marginHorizontal: 8 },
  userWrapper: { alignItems: "flex-end" },
  assistantWrapper: { alignItems: "flex-start" },
  bubble: { padding: 12, borderWidth: 1 },
  timestamp: { fontSize: 10, marginTop: 4 },
  systemContainer: { alignItems: "center", marginVertical: 10, width: "100%" },
  systemCard: {
    borderWidth: 1,
    paddingVertical: 8,
    paddingHorizontal: 14,
    maxWidth: "92%",
  },
  pillsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginTop: 8,
  },
  pillButton: {
    borderWidth: 1.25,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
});
