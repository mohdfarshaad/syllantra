"use client";

import { useAuth } from "../providers/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loading } from "@/components/loading";
import { DashboardShell } from "@/components/dashboard-shell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login");
    }
  }, [loading, user, router]);

  if (loading) {
    return <Loading title="Loading your dashboard..." />;
  }

  if (!user) return null;

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
