import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import type { ReactNode } from "react";

import { AuthContext } from "@/contexts/AuthContext";

import type { AuthContextValue, AuthState } from "@/contexts/AuthContext";

import type { AuthCredentials, AuthUser } from "@/types/auth";

import { ApiRequestError } from "@/services/api";
import { authService } from "@/services/auth.service";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({
    status: "checking",
    user: null,
  });

  const requestVersion = useRef(0);

  const checkSession = useCallback(async (): Promise<AuthState> => {
    try {
      const result = await authService.getCurrentUser();

      return {
        status: "authenticated",
        user: result.user,
      };
    } catch (error) {
      if (error instanceof ApiRequestError && error.status === 401) {
        return {
          status: "guest",
          user: null,
        };
      }

      return {
        status: "unavailable",
        user: null,
      };
    }
  }, []);

  const refreshSession = useCallback(async () => {
    const version = ++requestVersion.current;

    setState({
      status: "checking",
      user: null,
    });

    const nextState = await checkSession();

    if (version === requestVersion.current) {
      setState(nextState);
    }
  }, [checkSession]);

  useEffect(() => {
    const version = ++requestVersion.current;

    void checkSession().then((nextState) => {
      if (version === requestVersion.current) {
        setState(nextState);
      }
    });

    return () => {
      requestVersion.current += 1;
    };
  }, [checkSession]);

  const login = useCallback(async (credentials: AuthCredentials) => {
    const result = await authService.login(credentials);

    requestVersion.current += 1;

    setState({
      status: "authenticated",
      user: result.user,
    });
  }, []);

  const register = useCallback(async (credentials: AuthCredentials) => {
    await authService.register(credentials);
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();

    requestVersion.current += 1;

    setState({
      status: "guest",
      user: null,
    });
  }, []);

  const updateUser = useCallback((user: AuthUser) => {
    setState((current) => {
      if (current.status !== "authenticated" || current.user.id !== user.id) {
        return current;
      }

      return {
        status: "authenticated",
        user,
      };
    });
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      ...state,
      login,
      register,
      logout,
      refreshSession,
      updateUser,
    }),
    [state, login, register, logout, refreshSession, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
