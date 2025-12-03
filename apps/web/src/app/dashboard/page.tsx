"use client";

import { Loading } from "@/components/loading";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../providers/AuthProvider";

export default function DashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  console.log("User recived on the dashboard page:",user);
  

  useEffect(() => {
    if (!loading && user) {
      if (user.role === "SUPER_ADMIN") {
        router.replace("/dashboard/super-admin");
      } else if (user.role === "ORG_ADMIN") {
        router.replace("/dashboard/org-admin");
      }
    }
  }, [user, loading, router]);

  if (loading) {
    return <Loading title="Redirecting to your dashboard..." />;
  }

  return (
    <div className="flex items-center justify-center h-screen">
      <div className="text-lg">Redirecting to your dashboard...</div>
    </div>
  );
}
