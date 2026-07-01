import apiClient from "./apiClient";

export const AnalyticsService = {
  getAnalytics: async (payload: {
    month: string;
    year: string;
  }): Promise<any> => {
    return apiClient.get(
      `/analytics?month=${payload.month}&year=${payload.year}`,
    );
  },
};
