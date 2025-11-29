"use client";

import { useAuth } from "@/app/providers/AuthProvider";
import { useRouter } from "next/navigation";

function OrgAdminDashbaord() {
  const { user, loading } = useAuth();

  const router = useRouter();

  if (loading) return "loading..";
  if (!user) {
    router.push("/login");
    return null;
  }
  return <div>OrgAdminDashbaord</div>;
}

export default OrgAdminDashbaord;
