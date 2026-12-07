import apiClient from "../core/apiClient";

export interface ProfilePayload {
  payday_day?: number;
  minimum_safe_buffer?: number;
}

export const UserService = {
  getProfile: async (): Promise<any> => {
    return apiClient.get("/user/profile");
  },
  updateProfile: async (payload: ProfilePayload): Promise<any> => {
    return apiClient.put("/user/profile", payload);
  },
};
