"use client";

import {
  changePasswordAction,
  getSessionAction,
  loginAction,
  logoutAction,
  onboardAction,
} from "@/lib/actions/auth";
import { unwrapResult } from "@/lib/actions/types";
import type {
  ChangePasswordInput,
  LoginInput,
  OnboardResult,
  OnboardTenantInput,
} from "@/lib/types/auth.types";
import type { User } from "@/lib/types/user.types";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<User>;
  logout: () => Promise<void>;
  onboard: (input: OnboardTenantInput) => Promise<OnboardResult>;
  changePassword: (input: ChangePasswordInput) => Promise<void>;
  refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSession = useCallback(async (): Promise<User | null> => {
    try {
      const currentUser = unwrapResult(await getSessionAction());
      setUser(currentUser);
      setError(null);
      return currentUser;
    } catch (sessionError) {
      setUser(null);
      setError(
        sessionError instanceof Error
          ? sessionError.message
          : "Unable to restore your session",
      );
      return null;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      await loadSession();
      if (!cancelled) {
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [loadSession]);

  const login = useCallback(async (input: LoginInput) => {
    const sessionUser = unwrapResult(await loginAction(input));
    setUser(sessionUser);
    setError(null);
    return sessionUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await logoutAction();
    } finally {
      setUser(null);
    }
  }, []);

  const onboard = useCallback(async (input: OnboardTenantInput) => {
    const result = unwrapResult(await onboardAction(input));
    setError(null);
    return result;
  }, []);

  const changePassword = useCallback(async (input: ChangePasswordInput) => {
    unwrapResult(await changePasswordAction(input));
  }, []);

  const refreshUser = useCallback(async () => loadSession(), [loadSession]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      error,
      isAuthenticated: Boolean(user),
      login,
      logout,
      onboard,
      changePassword,
      refreshUser,
    }),
    [user, loading, error, login, logout, onboard, changePassword, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }

  return context;
}
