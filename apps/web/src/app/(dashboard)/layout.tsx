"use client";

import { Loading } from "@/components/loading";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../providers/AuthProvider";
import { DashboardShell } from "@/components/dashboard-shell";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, error } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!user && !loading) {
      router.replace("/login");
    }
  }, [user, loading, error, router]);

  if (loading || !user) {
    return <Loading title="Loading your dashboard...📊" />;
  }
  return <DashboardShell user={user}>{children}</DashboardShell>;
}
