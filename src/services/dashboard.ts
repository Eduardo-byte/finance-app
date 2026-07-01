import apiClient from "./apiClient";

export const DashboardService = {
  getStats: async (payload: { showAiInsights: string }): Promise<any> => {
    return apiClient.get(
      `/dashboard/stats?showAiInsights=${payload.showAiInsights}`,
    );
  },
};
