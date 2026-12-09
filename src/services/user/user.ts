import apiClient from "../core/apiClient";
import { AiProviderTier, AiTierModelPreferences } from "../../ai/types/ai";

export type ThemeMode = "light" | "dark";
export type UserRole = "super_admin" | "user";

export interface ProfilePayload {
  payday_day?: number;
  minimum_safe_buffer?: number;
  payday_weekend_adjustment?: string;
  reporting_cycle_mode?: string;
  first_name?: string | null;
  last_name?: string | null;
  show_ai_insights?: boolean;
  ai_provider_order?: AiProviderTier[];
  ai_local_only?: boolean;
  ai_tier_models?: Record<string, string | null>;
  selected_ai_model_id?: string;
  theme_mode?: ThemeMode;
}

export interface UserProfileResponse {
  id?: string;
  email?: string | null;
  role?: UserRole;
  first_name?: string | null;
  last_name?: string | null;
  payday_day?: number | null;
  minimum_safe_buffer?: number | null;
  payday_weekend_adjustment?: string | null;
  reporting_cycle_mode?: string | null;
  show_ai_insights?: boolean;
  ai_provider_order?: AiProviderTier[];
  ai_local_only?: boolean;
  ai_tier_models?: AiTierModelPreferences;
  selected_ai_model_id?: string;
  theme_mode?: ThemeMode;
  created_at?: string;
}

export const UserService = {
  getProfile: async (): Promise<UserProfileResponse> => {
    return apiClient.get("/user/profile");
  },
  updateProfile: async (
    payload: ProfilePayload,
  ): Promise<UserProfileResponse> => {
    return apiClient.put("/user/profile", payload);
  },
};
