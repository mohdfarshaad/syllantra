"use client";

import { useAuth } from "@/app/providers/AuthProvider";
import { useRouter } from "next/navigation";

function SuperAdminDashbaord() {
  const { user, loading } = useAuth();

  console.log("User from context: ", user);

  console.log("User role from context: ", user?.role);

  const router = useRouter();

  if (loading) return "loading..";
  if (!user) {
    router.push("/login");
    return null;
  }
  return <div>SuperAdminDashbaord</div>;
}

export default SuperAdminDashbaord;
