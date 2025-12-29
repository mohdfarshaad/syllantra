"use client";

import { useAuth } from "../providers/AuthProvider";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loading } from "@/components/loading";

export default function DashboardIndex() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (user.role === "SUPER_ADMIN") {
        router.replace("/dashboard/super-admin");
      } else if (user.role === "ORG_ADMIN") {
        router.replace("/dashboard/org-admin");
      }
    }
  }, [loading, user, router]);

  return <Loading title="Redirecting to your dashboard..." />;
}
