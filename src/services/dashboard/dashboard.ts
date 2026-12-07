import apiClient from "../core/apiClient";

export const DashboardService = {
  getStats: async (payload: { showAiInsights: string }): Promise<any> => {
    return apiClient.get(
      `/dashboard/stats?showAiInsights=${payload.showAiInsights}`,
    );
  },
  getSummary: async (payload: { showAiInsights: string }): Promise<any> => {
    return apiClient.get(
      `/dashboard/summary?showAiInsights=${payload.showAiInsights}`,
    );
  },
};
