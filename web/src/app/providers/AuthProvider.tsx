"use client";

import { AuthAPI } from "@/lib/api/auth";
import { User } from "@/lib/types/user.types";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import { usePathname, useRouter } from "next/navigation";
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
  const pathname = usePathname();

  const fetchUser = useCallback(async (skipLoading = false) => {
    if (!skipLoading) setLoading(true);
    try {
      const res = await AuthAPI.me();

      console.log("Auth Status:", res.status);

      if (res.ok) {
        const userData = await res.json();
        console.log("User Data:", userData);
        setUser(userData);
      } else {
        console.log("No user found, status", res.status);
        setUser(null);
      }
    } catch (error) {
      console.error("Auth error", error);
      setUser(null);
    } finally {
      if (!skipLoading) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (pathname !== "/login") {
      fetchUser(true);
    }
  }, [pathname, fetchUser]);

  const login = async (data: { email: string; password: string }) => {
    setError(null);

    const res = await AuthAPI.login(data);
    if (!res.ok) {
      setError("Login failed");
      throw new Error("Login failed");
    }

    const userRes = await AuthAPI.me();
    if (!userRes.ok) {
      throw new Error("Failed to fetch user");
    }

    const userData: User = await userRes.json();
    setUser(userData);

    if (userData.role == "SUPER_ADMIN") {
      router.replace("/super-admin");
    } else if (userData.role == "ORG_ADMIN") {
      router.replace("/org-admin");
    } else {
      router.replace("/dashboard");
    }
    
    router.refresh();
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
