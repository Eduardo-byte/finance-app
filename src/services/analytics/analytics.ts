import apiClient from "../core/apiClient";

export const AnalyticsService = {
  getAnalytics: async (payload: {
    month: string;
    year: string;
    filter?: "my_share" | "household" | "combined";
  }): Promise<any> => {
    let url = `/analytics?month=${payload.month}&year=${payload.year}`;
    if (payload.filter) {
      url += `&filter=${payload.filter}`;
    }
    return apiClient.get(url);
  },
};
