import apiClient from "../core/apiClient";

export interface UpdatePasswordResponse {
  success: boolean;
  data?: unknown;
}

export const AuthService = {
  updatePassword: async (password: string): Promise<UpdatePasswordResponse> => {
    return apiClient.post("/auth/update-password", { password });
  },
};
