import type { UserRole } from "@/lib/types/user.types";

export function homeForRole(role: UserRole): string {
  return role === "SUPER_ADMIN" ? "/super-admin" : "/org-admin";
}

export function roleLabel(role: UserRole): string {
  switch (role) {
    case "SUPER_ADMIN":
      return "Super Administrator";
    case "ORG_ADMIN":
      return "Institution Administrator";
    case "TEACHER":
      return "Teacher";
  }
}
