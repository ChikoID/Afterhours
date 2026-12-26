import { apiGet, apiPut } from "@/services/api";
import type { AuthResponse } from "@/types/auth";
import type { UpdateProfileInput } from "@/types/profile";

export const profileService = {
  getProfile() {
    return apiGet<AuthResponse>("/api/profile/me");
  },

  updateProfile(input: UpdateProfileInput) {
    return apiPut<AuthResponse>("/api/profile/me", input);
  },
};
