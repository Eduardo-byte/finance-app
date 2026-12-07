import apiClient from "../../services/core/apiClient";
import {
  AiActionDraft,
  AiChoiceOption,
  AiCloudOrLocalProvider,
  AiConfirmedActionReceipt,
  AiModelsDiscoveryResponse,
} from "../types/ai";

export interface ChatMessage {
  role: string;
  content: string;
}

export interface AiChatRequestPayload {
  message: string;
  history: ChatMessage[];
  provider?: string;
  model?: string;
  providerOrder?: AiCloudOrLocalProvider[];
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

export const AiChatService = {
  getModels: async (): Promise<AiModelsDiscoveryResponse> => {
    return apiClient.get("/ai/models");
  },
  chat: async (
    payload: AiChatRequestPayload,
  ): Promise<AiChatResponsePayload> => {
    return apiClient.post("/ai/chat", payload);
  },
  confirmAction: async (
    draft: AiActionDraft | Record<string, unknown>,
  ): Promise<AiConfirmedActionReceipt> => {
    return apiClient.post("/ai/confirm-action", draft);
  },
};
