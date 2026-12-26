import { apiGet, apiPost } from "@/services/api";
import type { AuthCredentials, AuthResponse } from "@/types/auth";

export const authService = {
  register(credentials: AuthCredentials) {
    return apiPost<AuthResponse>("/api/auth/register", credentials);
  },

  login(credentials: AuthCredentials) {
    return apiPost<AuthResponse>("/api/auth/login", credentials);
  },

  getCurrentUser() {
    return apiGet<AuthResponse>("/api/auth/me");
  },

  logout() {
    return apiPost<null>("/api/auth/logout", {});
  },
};
