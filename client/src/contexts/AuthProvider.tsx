import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import type { ReactNode } from "react";

import { AuthContext } from "@/contexts/AuthContext";

import type {
  AuthContextValue,
  AuthState,
} from "@/contexts/AuthContext";

import type {
  AuthCredentials,
  AuthUser,
} from "@/types/auth";

import { ApiError } from "@/services/api";
import { authService } from "@/services/auth.service";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({
  children,
}: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({
    status: "checking",
    user: null,
  });

  const requestVersion = useRef(0);

  const refreshSession = useCallback(async () => {
    const version = ++requestVersion.current;

    setState({
      status: "checking",
      user: null,
    });

    try {
      const result =
        await authService.getCurrentUser();

      if (version !== requestVersion.current) {
        return;
      }

      setState({
        status: "authenticated",
        user: result.user,
      });
    } catch (error) {
      if (version !== requestVersion.current) {
        return;
      }

      if (
        error instanceof ApiError &&
        error.status === 401
      ) {
        setState({
          status: "guest",
          user: null,
        });

        return;
      }

      setState({
        status: "unavailable",
        user: null,
      });
    }
  }, []);

  useEffect(() => {
    void refreshSession();

    return () => {
      requestVersion.current += 1;
    };
  }, [refreshSession]);

  const login = useCallback(
    async (credentials: AuthCredentials) => {
      const result =
        await authService.login(credentials);

      requestVersion.current += 1;

      setState({
        status: "authenticated",
        user: result.user,
      });
    },
    [],
  );

  const register = useCallback(
    async (credentials: AuthCredentials) => {
      await authService.register(credentials);
    },
    [],
  );

  const logout = useCallback(async () => {
    await authService.logout();

    requestVersion.current += 1;

    setState({
      status: "guest",
      user: null,
    });
  }, []);

  const updateUser = useCallback(
    (user: AuthUser) => {
      setState((current) => {
        if (
          current.status !== "authenticated" ||
          current.user.id !== user.id
        ) {
          return current;
        }

        return {
          status: "authenticated",
          user,
        };
      });
    },
    [],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      login,
      register,
      logout,
      refreshSession,
      updateUser,
    }),
    [
      state,
      login,
      register,
      logout,
      refreshSession,
      updateUser,
    ],
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}