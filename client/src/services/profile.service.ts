import { apiGet, apiPut } from "@/services/api";
import type { AuthResponse } from "@/types/auth";
import type { UpdateProfileInput } from "@/types/profile";

export const profileService = {
  getProfile() {
    return apiGet<AuthResponse>("/profile/me");
  },

  updateProfile(input: UpdateProfileInput) {
    return apiPut<AuthResponse>("/profile/me", input);
  },
};
