import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
    View,
    StyleSheet,
    FlatList,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    TouchableOpacity,
    ActivityIndicator,
    Modal,
    SafeAreaView,
    ScrollView
} from 'react-native';
import { Send, X, Bot, User, ArrowLeftRight, FolderPlus, Sparkles } from 'lucide-react-native';

import { useAppTheme } from '../../theme';
import { callEdgeFunction } from '../../services/api';

// UI Components
import { AppCard } from './AppCard';
import { AppText } from './AppText';
import { AppBadge } from './AppBadge';
import { AmountText } from './AmountText';

const MODELS = [
    // ⚙️ Core / Local defaults
    { id: 'default', name: 'Auto-Fallback', icon: '✨', provider: 'local', model: 'default' },
    { id: 'ollama', name: 'Local Ollama', icon: '🦙', provider: 'ollama', model: 'gemma3:1b' },

    // ♊ Google Gemini Models (Generations 1.5, 2.0, 2.5, 3.1 & 3.5)
    { id: 'gemini-3.5-flash', name: 'Gemini 3.5 Flash', icon: '♊', provider: 'gemini', model: 'gemini-3.5-flash' },
    { id: 'gemini-3.1-lite', name: 'Gemini 3.1 Lite', icon: '♊', provider: 'gemini', model: 'gemini-3.1-flash-lite' },
    { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', icon: '♊', provider: 'gemini', model: 'gemini-2.5-pro' },
    { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', icon: '♊', provider: 'gemini', model: 'gemini-2.5-flash' },
    { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', icon: '♊', provider: 'gemini', model: 'gemini-2.0-flash' },
    { id: 'gemini-2.0-lite', name: 'Gemini 2.0 Lite', icon: '♊', provider: 'gemini', model: 'gemini-2.0-flash-lite' },
    { id: 'gemini-1.5-flash', name: 'Gemini 1.5 Flash', icon: '♊', provider: 'gemini', model: 'gemini-1.5-flash' },

    // 💬 OpenAI Models (Flagships & Reasoning Models)
    { id: 'gpt-4o-mini', name: 'GPT-4o Mini', icon: '💬', provider: 'openai', model: 'gpt-4o-mini' },
    { id: 'gpt-4o', name: 'GPT-4o', icon: '💬', provider: 'openai', model: 'gpt-4o' },
    { id: 'o3-mini', name: 'o3-Mini', icon: '🧠', provider: 'openai', model: 'o3-mini' },
    { id: 'o1-mini', name: 'o1-Mini', icon: '🧠', provider: 'openai', model: 'o1-mini' },
    { id: 'o1', name: 'o1', icon: '🧠', provider: 'openai', model: 'o1' },
];

interface Message {
    id: string;
    role: 'user' | 'assistant' | 'system';
    content: string;
    actionExecuted?: any;
    timestamp: Date;
}

interface AppAiChatModalProps {
    visible: boolean;
    onClose: () => void;
    initialPrompt?: string; // Preloaded context (e.g. clicked insight tip)
}

export const AppAiChatModal = ({ visible, onClose, initialPrompt }: AppAiChatModalProps) => {
    const { colors, spacing, radius } = useAppTheme();
    const [selectedModel, setSelectedModel] = useState(MODELS[0]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputText, setInputText] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const flatListRef = useRef<FlatList>(null);
    const hasTriggeredInitial = useRef(false);

    // Auto-trigger Gemma for tapped insights
    const autoTriggerPrompt = useCallback(async (promptText: string, welcomeMsg: Message) => {
        if (hasTriggeredInitial.current) return;
        hasTriggeredInitial.current = true;
        setIsLoading(true);

        try {
            const result = await callEdgeFunction('ai-chat', 'POST', {
                message: `Analyze and give me expert advice on this insight: "${promptText}". Tell me concrete ways to improve this. Keep your reply mathematically detailed but extremely direct (max 3 sentences).`,
                history: [],
                provider: selectedModel.provider,
                model: selectedModel.model
            });

            const assistantMsg: Message = {
                id: Date.now().toString(),
                role: 'assistant',
                content: result.reply,
                actionExecuted: result.actionExecuted,
                timestamp: new Date()
            };

            setMessages([welcomeMsg, {
                id: 'init-user',
                role: 'user',
                content: `Could you analyze this insight: "${promptText}"?`,
                timestamp: new Date()
            }, assistantMsg]);
        } catch (error) {
            console.error('Error auto-triggering chat modal:', error);
            const errorMsg: Message = {
                id: Date.now().toString(),
                role: 'system',
                content: `⚠️ Error: Could not connect to AI Copilot. Please check if your local Supabase edge function and Ollama server are running.`,
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
        }
    }, [selectedModel]);

    // Initialize/Reset chat list when modal opens
    useEffect(() => {
        if (visible) {
            hasTriggeredInitial.current = false;
            const defaultWelcome = {
                id: 'welcome',
                role: 'assistant' as const,
                content: '👋 Hello! I am your Gemma AI Financial Copilot.\n\nAsk me anything about your balance, or tell me to add categories or transactions locally on-device!',
                timestamp: new Date()
            };

            if (initialPrompt) {
                // If there is an initial prompt, construct it and trigger auto-send!
                const userPromptMsg: Message = {
                    id: 'init-user',
                    role: 'user' as const,
                    content: `Can you analyze and give me expert advice on this insight: "${initialPrompt}"?`,
                    timestamp: new Date()
                };
                setMessages([defaultWelcome, userPromptMsg]);
                autoTriggerPrompt(initialPrompt, defaultWelcome);
            } else {
                setMessages([defaultWelcome]);
            }
        } else {
            setMessages([]);
            setIsLoading(false);
        }
    }, [visible, initialPrompt, autoTriggerPrompt]);

    // Auto-scroll to end when messages change
    useEffect(() => {
        if (messages.length > 0) {
            setTimeout(() => {
                flatListRef.current?.scrollToEnd({ animated: true });
            }, 150);
        }
    }, [messages, isLoading]);

    const handleSend = async () => {
        const text = inputText.trim();
        if (!text || isLoading) return;

        setInputText('');
        const userMsgId = Date.now().toString();
        const userMsg: Message = {
            id: userMsgId,
            role: 'user',
            content: text,
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMsg]);
        setIsLoading(true);

        try {
            const history = messages
                .slice(-10)
                .filter(m => m.id !== 'welcome')
                .map(m => ({
                    role: m.role,
                    content: m.content
                }));

            const result = await callEdgeFunction('ai-chat', 'POST', {
                message: text,
                history,
                provider: selectedModel.provider,
                model: selectedModel.model
            });

            const assistantMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: result.reply,
                actionExecuted: result.actionExecuted,
                timestamp: new Date()
            };

            setMessages(prev => [...prev, assistantMsg]);
        } catch (error) {
            console.error('Error sending chat inside modal:', error);
            const errorMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'system',
                content: `⚠️ Error: Could not connect to AI Copilot. Please check if your local Supabase edge function and Ollama server are running.`,
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMsg]);
        } finally {
            setIsLoading(false);
        }
    };

    const renderActionReceipt = (action: any) => {
        if (!action) return null;
        const { type, data } = action;

        if (type === 'create_transaction' && data) {
            return (
                <AppCard variant="elevated" style={[styles.receiptCard, { borderColor: colors.success }]}>
                    <View style={styles.receiptHeader}>
                        <ArrowLeftRight size={14} color={colors.success} />
                        <AppText variant="caption" weight="bold" color="success" style={{ marginLeft: spacing.xs, textTransform: 'uppercase' }}>
                            Transaction Logged via AI
                        </AppText>
                    </View>
                    <View style={styles.receiptRow}>
                        <AppText variant="body" weight="semibold" style={{ flex: 1 }}>
                            {data.note || 'Logged Expense'}
                        </AppText>
                        <AmountText value={data.amount} type={data.type} variant="body" weight="bold" />
                    </View>
                    <View style={[styles.receiptFooter, { borderTopColor: colors.border }]}>
                        <AppText variant="caption" color="textSecondary">
                            📅 {new Date(data.date).toLocaleDateString()}
                        </AppText>
                        <AppBadge label="Success" variant="success" />
                    </View>
                </AppCard>
            );
        }

        if (type === 'create_category' && data) {
            return (
                <AppCard variant="elevated" style={[styles.receiptCard, { borderColor: colors.primary }]}>
                    <View style={styles.receiptHeader}>
                        <FolderPlus size={14} color={colors.primary} />
                        <AppText variant="caption" weight="bold" color="primary" style={{ marginLeft: spacing.xs, textTransform: 'uppercase' }}>
                            New Category Created via AI
                        </AppText>
                    </View>
                    <View style={styles.receiptRow}>
                        <AppText variant="body" weight="bold" style={{ flex: 1 }}>
                            📂 {data.name}
                        </AppText>
                        <AppBadge label={data.type === 'income' ? 'Income' : 'Expense'} variant="neutral" />
                    </View>
                    <View style={[styles.receiptFooter, { borderTopColor: colors.border }]}>
                        <AppText variant="caption" color="textSecondary">
                            Action completed offline
                        </AppText>
                        <AppBadge label="Active" variant="success" />
                    </View>
                </AppCard>
            );
        }

        return null;
    };

    const renderMessageItem = ({ item }: { item: Message }) => {
        const isUser = item.role === 'user';
        const isSystem = item.role === 'system';

        if (isSystem) {
            return (
                <View style={styles.systemContainer}>
                    <AppCard variant="muted" style={[styles.systemCard, { backgroundColor: '#FEE2E2', borderColor: '#FCA5A5' }]}>
                        <AppText variant="caption" style={{ color: '#991B1B', lineHeight: 18 }}>
                            {item.content}
                        </AppText>
                    </AppCard>
                </View>
            );
        }

        return (
            <View style={[styles.messageContainer, isUser ? styles.userContainer : styles.assistantContainer]}>
                {!isUser && (
                    <View style={[styles.avatar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                        <Bot size={16} color={colors.primary} />
                    </View>
                )}

                <View style={[styles.bubbleWrapper, isUser ? styles.userWrapper : styles.assistantWrapper]}>
                    <AppCard
                        variant={isUser ? "elevated" : "default"}
                        style={[
                            styles.bubble,
                            isUser
                                ? { backgroundColor: colors.primary, borderColor: colors.primary }
                                : { backgroundColor: colors.surface, borderColor: colors.border }
                        ]}
                    >
                        <AppText
                            variant="body"
                            style={[
                                isUser ? { color: '#ffffff' } : { color: colors.textPrimary },
                                { lineHeight: 22 }
                            ]}
                        >
                            {item.content}
                        </AppText>
                    </AppCard>

                    {item.actionExecuted && renderActionReceipt(item.actionExecuted)}

                    <AppText variant="caption" color="textSecondary" style={styles.timestamp}>
                        {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
        <Modal visible={visible} animationType="slide" transparent={false} onRequestClose={onClose}>
            <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
                {/* Header Row */}
                <View style={[styles.header, { borderBottomColor: colors.border, padding: spacing.md, backgroundColor: colors.surface }]}>
                    <View style={styles.headerTitleRow}>
                        <Sparkles size={20} color={colors.primary} style={{ marginRight: spacing.sm }} />
                        <View>
                            <AppText variant="cardTitle" weight="bold">
                                AI Copilot Assistant
                            </AppText>
                            <AppText variant="caption" color="textSecondary">
                                Active Model: {selectedModel.name}
                            </AppText>
                        </View>
                    </View>
                    <TouchableOpacity onPress={onClose} style={[styles.closeBtn, { backgroundColor: colors.background, borderRadius: radius.full }]}>
                        <X size={18} color={colors.textPrimary} />
                    </TouchableOpacity>
                </View>

                {/* Model Selector Bar */}
                <View style={[styles.modelSelectorContainer, { borderBottomColor: colors.border, backgroundColor: colors.surface }]}>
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
                                            backgroundColor: isSelected ? colors.primary : colors.surfaceMuted,
                                            borderColor: isSelected ? colors.primary : colors.border,
                                        }
                                    ]}
                                    onPress={() => setSelectedModel(item)}
                                    activeOpacity={0.8}
                                >
                                    <AppText style={{ marginRight: 4 }}>{item.icon}</AppText>
                                    <AppText
                                        variant="caption"
                                        weight={isSelected ? 'bold' : 'medium'}
                                        style={{ color: isSelected ? '#ffffff' : colors.textSecondary }}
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
                    behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
                    keyboardVerticalOffset={Platform.OS === 'ios' ? 44 : 50} // Offsets for Android and iOS modal contexts
                >
                    {/* Message Thread list */}
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        renderItem={renderMessageItem}
                        keyExtractor={item => item.id}
                        contentContainerStyle={[styles.chatList, { padding: spacing.md }]}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                        ListFooterComponent={
                            isLoading ? (
                                <View style={styles.loadingContainer}>
                                    <ActivityIndicator size="small" color={colors.primary} />
                                    <AppText variant="caption" color="textSecondary" style={{ marginLeft: spacing.xs }}>
                                        {selectedModel.name} is formulating detailed analysis...
                                    </AppText>
                                </View>
                            ) : null
                        }
                    />

                    {/* Chat Input Dock */}
                    <View style={[styles.inputDock, { borderTopColor: colors.border, padding: spacing.md, backgroundColor: colors.surface }]}>
                        <TextInput
                            value={inputText}
                            onChangeText={setInputText}
                            placeholder="Type an expense, command, or question..."
                            placeholderTextColor={colors.textSecondary}
                            style={[styles.input, {
                                backgroundColor: colors.background,
                                borderColor: colors.border,
                                color: colors.textPrimary,
                                borderRadius: radius.lg,
                                paddingHorizontal: spacing.md,
                                paddingTop: spacing.sm,
                                paddingBottom: spacing.sm,
                            }]}
                            multiline={true}
                            maxLength={500}
                        />
                        <TouchableOpacity
                            onPress={handleSend}
                            disabled={!inputText.trim() || isLoading}
                            style={[styles.sendBtn, {
                                backgroundColor: (inputText.trim() && !isLoading) ? colors.primary : colors.border,
                                borderRadius: radius.full,
                                marginBottom: spacing.xs
                            }]}
                        >
                            <Send size={18} color={colors.background} />
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottomWidth: 1,
    },
    headerTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    closeBtn: {
        width: 32,
        height: 32,
        alignItems: 'center',
        justifyContent: 'center',
    },
    chatList: {
        flexGrow: 1,
    },
    messageContainer: {
        flexDirection: 'row',
        marginBottom: 16,
        alignItems: 'flex-start',
    },
    userContainer: {
        justifyContent: 'flex-end',
    },
    assistantContainer: {
        justifyContent: 'flex-start',
    },
    avatar: {
        width: 32,
        height: 32,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
    },
    bubbleWrapper: {
        maxWidth: '80%',
        marginHorizontal: 8,
    },
    userWrapper: {
        alignItems: 'flex-end',
    },
    assistantWrapper: {
        alignItems: 'flex-start',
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
        alignItems: 'center',
        marginVertical: 12,
        width: '100%',
    },
    systemCard: {
        borderWidth: 1,
        paddingVertical: 8,
        paddingHorizontal: 16,
        maxWidth: '90%',
    },
    loadingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginVertical: 12,
    },
    inputDock: {
        flexDirection: 'row',
        alignItems: 'flex-end',
        borderTopWidth: 1,
        paddingBottom: Platform.OS === 'ios' ? 16 : 12,
    },
    input: {
        flex: 1,
        minHeight: 50,
        maxHeight: 120,
        borderWidth: 1,
        fontSize: 15,
    },
    sendBtn: {
        width: 48,
        height: 48,
        marginLeft: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    modelSelectorContainer: {
        borderBottomWidth: 1,
        paddingVertical: 8,
    },
    modelSelectorScroll: {
        paddingHorizontal: 12,
        alignItems: 'center',
        flexDirection: 'row',
    },
    modelChip: {
        flexDirection: 'row',
        alignItems: 'center',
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
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 6,
    },
    receiptRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 8,
    },
    receiptFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        paddingTop: 6,
        marginTop: 4,
    }
});
