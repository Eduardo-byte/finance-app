import apiClient from "../../services/core/apiClient";

export interface ChatMessage {
  role: string;
  content: string;
}

export const AiChatService = {
  chat: async (payload: {
    message: string;
    history: ChatMessage[];
  }): Promise<any> => {
    return apiClient.post("/ai/chat", payload);
  },
  confirmAction: async (draft: any): Promise<any> => {
    return apiClient.post("/ai/confirm-action", draft);
  },
};
