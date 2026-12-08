"use client";

import { useAuth } from "../providers/AuthProvider";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { Loading } from "@/components/loading";
import { DashboardShell } from "@/components/dashboard-shell";
import { homeForRole } from "@/lib/auth/role-home";

const TEACHER_ALLOWED_PREFIXES = [
  "/org-admin/attendance",
  "/org-admin/students",
  "/org-admin/timetable",
  "/org-admin/profile",
];

function isTeacherAllowed(pathname: string): boolean {
  if (pathname === "/org-admin") return true;
  return TEACHER_ALLOWED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (user.role === "SUPER_ADMIN" && !pathname.startsWith("/super-admin")) {
      router.replace(homeForRole(user.role));
      return;
    }

    if (user.role !== "SUPER_ADMIN" && pathname.startsWith("/super-admin")) {
      router.replace(homeForRole(user.role));
      return;
    }

    if (user.role === "TEACHER" && !isTeacherAllowed(pathname)) {
      router.replace(homeForRole(user.role));
    }
  }, [loading, user, pathname, router]);

  if (loading) {
    return <Loading title="Loading your dashboard..." />;
  }

  if (!user) return null;

  return <DashboardShell user={user}>{children}</DashboardShell>;
}
