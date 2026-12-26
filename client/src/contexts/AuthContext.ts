import { createContext } from "react";

import type {
  AuthCredentials,
  AuthUser,
} from "@/types/auth";

export type AuthState =
  | {
      status: "checking";
      user: null;
    }
  | {
      status: "guest";
      user: null;
    }
  | {
      status: "unavailable";
      user: null;
    }
  | {
      status: "authenticated";
      user: AuthUser;
    };

export type AuthContextValue = AuthState & {
  login: (
    credentials: AuthCredentials,
  ) => Promise<void>;

  register: (
    credentials: AuthCredentials,
  ) => Promise<void>;

  logout: () => Promise<void>;

  refreshSession: () => Promise<void>;

  updateUser: (user: AuthUser) => void;
};

export const AuthContext =
  createContext<AuthContextValue | null>(null);