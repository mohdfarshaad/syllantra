"use client";

import { useAuth } from "../providers/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loading } from "@/components/loading";
import { homeForRole } from "@/lib/auth/role-home";

export default function DashboardIndex() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    router.replace(user ? homeForRole(user.role) : "/login");
  }, [loading, user, router]);

  return <Loading title="Redirecting to your dashboard..." />;
}
