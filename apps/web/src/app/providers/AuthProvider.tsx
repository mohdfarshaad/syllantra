"use client";

import { AuthAPI } from "@/lib/api/auth";
import { User } from "@/lib/types/user.types";
import { PUBLIC_ROUTES } from "@/middleware";
import { useRouter } from "next/navigation";
import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (data: { email: string; password: string }) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  clearError: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const fetchUser = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await AuthAPI.me();

      if (res.ok) {
        const userData = await res.json();

        setUser(userData);
      } else if (res.status === 401) {
        setUser(null);
      } else {
        setUser(null);
        setError("Failed to load user data");
      }
    } catch (error) {
      console.error("❌ Error fetching user:", error);
      setUser(null);
      setError("Network error while fetching user data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const path = window.location.pathname;

    if (PUBLIC_ROUTES.includes(path)) {
      setLoading(false);
      return;
    }
    fetchUser();
  }, []);

  const login = async (data: { email: string; password: string }) => {
    setError(null);
    try {
      const res = await AuthAPI.login(data);

      if (res.ok) {
        const loginData = await res.json();

        if (loginData.refreshToken) {
          localStorage.setItem("refreshToken", loginData.refreshToken);
        }
        await fetchUser();

        const role = user?.role;

        if (role == "ORG_ADMIN") {
          router.push("/org-admin");
        } else if (role == "SUPER_ADMIN") {
          router.push("/super-admin");
        } else {
          router.push("/login");
        }
      } else {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Login failed");
      }
    } catch (error) {
      console.error("❌ Login error:", error);
      setError("Login failed");
      throw error;
    }
  };

  const logout = async () => {
    try {
      await AuthAPI.logout();
    } catch (e) {
      console.error("Logout failed:", e);
    } finally {
      localStorage.removeItem("refreshToken");
      setUser(null);
      setError(null);
      router.push("/login");
    }
  };

  const clearError = () => setError(null);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        logout,
        fetchUser,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
