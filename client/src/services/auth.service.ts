import { apiGet, apiPost } from "@/services/api";
import type { AuthCredentials, AuthResponse } from "@/types/auth";

export const authService = {
  register(credentials: AuthCredentials) {
    return apiPost<AuthResponse>("/auth/register", credentials);
  },

  login(credentials: AuthCredentials) {
    return apiPost<AuthResponse>("/auth/login", credentials);
  },

  getCurrentUser() {
    return apiGet<AuthResponse>("/auth/me");
  },

  logout() {
    return apiPost<null>("/auth/logout", {});
  },
};
