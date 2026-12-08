import {
  Home,
  Building2,
  Users,
  BookOpen,
  Calendar,
  Settings,
  GraduationCap,
  ClipboardCheck,
  LucideIcon,
  Layers,
  BarChart3,
  UserRound,
} from "lucide-react";

export type NavItem = {
  name: string;
  href: string;
  icon: LucideIcon;
  subRoutes?: NavItem[];
  badge?: string | number;
};

export type Role = "SUPER_ADMIN" | "ORG_ADMIN" | "TEACHER";

export const NAVIGATION_CONFIG: Record<Role, NavItem[]> = {
  SUPER_ADMIN: [
    {
      name: "Dashboard",
      href: "/super-admin",
      icon: Home,
    },
    {
      name: "Organizations",
      href: "/super-admin/schools",
      icon: Building2,
    },
    {
      name: "Users & Roles",
      href: "/super-admin/users",
      icon: Users,
    },
    {
      name: "System Settings",
      href: "/super-admin/settings",
      icon: Settings,
    },
    {
      name: "My Profile",
      href: "/super-admin/profile",
      icon: UserRound,
    },
  ],

  ORG_ADMIN: [
    {
      name: "Dashboard",
      href: "/org-admin",
      icon: Home,
    },
    {
      name: "Attendance",
      href: "/org-admin/attendance",
      icon: ClipboardCheck,
      badge: "Live",
    },
    {
      name: "Students",
      href: "/org-admin/students",
      icon: GraduationCap,
    },
    {
      name: "Teachers & Staff",
      href: "/org-admin/teachers",
      icon: Users,
    },
    {
      name: "Classes & Divisions",
      href: "/org-admin/class-divisions",
      icon: Layers,
    },
    {
      name: "Subjects & Courses",
      href: "/org-admin/subjects",
      icon: BookOpen,
    },
    {
      name: "Timetable & Schedule",
      href: "/org-admin/timetable",
      icon: Calendar,
    },
    {
      name: "Attendance Reports",
      href: "/org-admin/reports",
      icon: BarChart3,
    },
    {
      name: "Institution Settings",
      href: "/org-admin/settings",
      icon: Settings,
    },
  ],

  TEACHER: [
    {
      name: "Dashboard",
      href: "/org-admin",
      icon: Home,
    },
    {
      name: "Mark Attendance",
      href: "/org-admin/attendance",
      icon: ClipboardCheck,
      badge: "Today",
    },
    {
      name: "My Students",
      href: "/org-admin/students",
      icon: GraduationCap,
    },
    {
      name: "My Schedule",
      href: "/org-admin/timetable",
      icon: Calendar,
    },
  ],
};

export function getNavigationForRole(role: Role): NavItem[] {
  return NAVIGATION_CONFIG[role] || NAVIGATION_CONFIG.ORG_ADMIN;
}

export function findActiveNavItem(
  pathname: string,
  navItems: NavItem[]
): NavItem | null {
  for (const item of navItems) {
    if (pathname === item.href || (item.href !== "/org-admin" && item.href !== "/super-admin" && pathname.startsWith(item.href))) {
      return item;
    }
    if (item.subRoutes) {
      const subItem = findActiveNavItem(pathname, item.subRoutes);
      if (subItem) return subItem;
    }
  }
  return null;
}
