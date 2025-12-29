"use client";

import { AuthAPI } from "@/lib/api/auth";
import { User } from "@/lib/types/user.types";
import { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";

type AuthContextType = {
  user: User | null;
  loading: boolean;
  error: string | null;
  login: (data: { email: string; password: string }) => Promise<void>;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const fetchUser = async () => {
    try {
      const res = await AuthAPI.me();
      if (res.ok) {
        setUser(await res.json());
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const login = async (data: { email: string; password: string }) => {
    setError(null);
    const res = await AuthAPI.login(data);
    if (!res.ok) {
      setError("Login failed");
      throw new Error("Login failed");
    }

    // cookies are set by backend
    router.replace("/dashboard");
  };

  const logout = async () => {
    await AuthAPI.logout();
    setUser(null);
    router.replace("/login");
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
