// src/lib/constants.ts

import {
  Home,
  Settings,
  BarChart,
  Calendar,
  School,
  LucideIcon,
  User2,
  BookOpen,
} from "lucide-react";

interface MenuItem {
  icon: LucideIcon;
  label: string;
  href: string;
}

export const APP_NAME = "Cohort360";
export const APP_LOGO = "/app_logo.png";

export const MENU_ITEMS: Record<string, MenuItem[]> = {
  SUPER_ADMIN: [
    { icon: Home, label: "Dashboard", href: "/dashboard/super-admin/" },
    {
      icon: School,
      label: "Organizations",
      href: "/dashboard/org-admin/schools",
    },
    { icon: Settings, label: "Settings", href: "/dashboard/settings" },
  ],
  ORG_ADMIN: [
    { icon: Home, label: "Dashboard", href: "/dashboard/org-admin/" },
    {
      icon: BookOpen,
      label: "Classes",
      href: "/dashboard/org-admin/teachers",
    },
    { icon: User2, label: "Students", href: "/dashboard/org-admin/students" },
    {
      icon: Calendar,
      label: "Events",
      href: "/dashboard/org-admin/timetables",
    },
    {
      icon: BarChart,
      label: "Analytics",
      href: "/dashboard/org-admin/reports",
    },
    {
      icon: Settings,
      label: "Settings",
      href: "/dashboard/org-admin/settings",
    },
  ],
};
