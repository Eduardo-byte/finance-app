import apiClient from "../../services/core/apiClient";
import {
  AiActionDraft,
  AiChoiceOption,
  AiConfirmedActionReceipt,
  AiModelsDiscoveryResponse,
  AiProviderTier,
  AiTierModelPreferences,
} from "../types/ai";
import { LocalAiModuleService } from "./localAiModule";
import { runDirectLanOllamaChat } from "./aiCredentials";
import {
  executeRoutedAiChat,
  type LocalAiContextRequest,
  type LocalAiContextResponse,
  type LocalAiInterpretRequest,
  type LocalAiInterpretResponse,
  type LocalAiChatResponse,
} from "./localAi";

export interface ChatMessage {
  role: string;
  content: string;
}

export interface AiChatRequestPayload {
  message: string;
  history: ChatMessage[];
  provider?: string;
  model?: string;
  providerOrder?: AiProviderTier[];
  strictProviderOrder?: boolean;
  aiLocalOnly?: boolean;
  aiTierModels?: AiTierModelPreferences;
  personalOllamaLanUrl?: string | null;
}

export interface AiChatResponsePayload {
  reply: string;
  actionExecuted?: { type?: string; data?: Record<string, unknown> } | null;
  actionsExecuted?: unknown[];
  draft?: AiActionDraft | null;
  choices?: AiChoiceOption[] | null;
  nextSteps?: AiChoiceOption[] | null;
  providerUsed?: string;
  modelUsed?: string;
}

export interface ScanReceiptRequestPayload {
  imageBase64?: string;
  mimeType?: "image/jpeg" | "image/png" | "image/webp";
  rawExtractionJson?: string;
  note?: string;
  provider?: string;
  model?: string;
  providerOrder?: AiProviderTier[];
  strictProviderOrder?: boolean;
  providerUsed?: string;
  modelUsed?: string;
}

export interface ReceiptExtractionSummary {
  merchant: string;
  amount: number;
  date: string;
  categoryName: string;
  lineItemsSummary: string;
  confidence: number;
}

export interface ScanReceiptResponsePayload {
  reply: string;
  draft: AiActionDraft;
  extraction: ReceiptExtractionSummary;
  providerUsed: string;
  modelUsed: string;
}

export const AI_CHAT_REQUEST_TIMEOUT_MS = 120000;

export const AiChatService = {
  getModels: async (): Promise<AiModelsDiscoveryResponse> => {
    return apiClient.get("/ai/models");
  },
  getLocalContext: async (
    payload: LocalAiContextRequest = {},
  ): Promise<LocalAiContextResponse> => {
    return apiClient.post("/ai/local/context", payload);
  },
  interpretLocalResponse: async (
    payload: LocalAiInterpretRequest,
  ): Promise<LocalAiInterpretResponse> => {
    return apiClient.post("/ai/local/interpret", payload);
  },
  chatOnServer: async (
    payload: Omit<
      AiChatRequestPayload,
      "aiLocalOnly" | "aiTierModels" | "personalOllamaLanUrl"
    >,
  ): Promise<AiChatResponsePayload> => {
    return apiClient.post("/ai/chat", payload, {
      timeout: AI_CHAT_REQUEST_TIMEOUT_MS,
    });
  },
  chat: async (
    payload: AiChatRequestPayload,
  ): Promise<AiChatResponsePayload> => {
    const result: LocalAiChatResponse = await executeRoutedAiChat(payload, {
      getCapabilities: LocalAiModuleService.getCapabilities,
      loadModel: LocalAiModuleService.loadModel,
      generateText: LocalAiModuleService.generateText,
      generateWithAiCore: LocalAiModuleService.generateWithAiCore,
      fetchLocalContext: (req) => AiChatService.getLocalContext(req),
      interpretLocalResponse: (req) => AiChatService.interpretLocalResponse(req),
      postServerChat: (req) =>
        AiChatService.chatOnServer(req) as Promise<LocalAiChatResponse>,
      runDirectLanOllamaChat: (opts) =>
        runDirectLanOllamaChat(opts, {
          fetchLocalContext: (req) => AiChatService.getLocalContext(req),
          interpretLocalResponse: (req) =>
            AiChatService.interpretLocalResponse(req),
        }),
    });
    return result as AiChatResponsePayload;
  },
  confirmAction: async (
    draft: AiActionDraft | Record<string, unknown>,
  ): Promise<AiConfirmedActionReceipt> => {
    return apiClient.post("/ai/confirm-action", draft);
  },
  scanReceipt: async (
    payload: ScanReceiptRequestPayload,
  ): Promise<ScanReceiptResponsePayload> => {
    return apiClient.post("/ai/receipt/scan", payload, {
      timeout: AI_CHAT_REQUEST_TIMEOUT_MS,
    });
  },
};
