// src/lib/constants.ts

import {
  Home,
  Settings,
  Calendar,
  School,
  LucideIcon,
  BookOpen,
  GraduationCap,
  ClipboardCheck,
  Users,
} from "lucide-react";
import { BRAND } from "@/config/brand";

export interface MenuItem {
  icon: LucideIcon;
  label: string;
  href: string;
}

export const APP_NAME = BRAND.name;
export const APP_SHORT_NAME = BRAND.shortName;
export const APP_TAGLINE = BRAND.tagline;
export const APP_DESCRIPTION = BRAND.description;
export const APP_LOGO = "/app_logo.png";

export const MENU_ITEMS: Record<string, MenuItem[]> = {
  SUPER_ADMIN: [
    { icon: Home, label: "Dashboard", href: "/super-admin" },
    {
      icon: School,
      label: "Organizations",
      href: "/super-admin/schools",
    },
    { icon: Users, label: "All Users", href: "/super-admin/users" },
    { icon: Settings, label: "System Settings", href: "/super-admin/settings" },
  ],
  ORG_ADMIN: [
    { icon: Home, label: "Dashboard", href: "/org-admin" },
    { icon: GraduationCap, label: "Students", href: "/org-admin/students" },
    { icon: ClipboardCheck, label: "Attendance", href: "/org-admin/attendance" },
    { icon: BookOpen, label: "Classes & Divisions", href: "/org-admin/class-divisions" },
    { icon: BookOpen, label: "Subjects & Courses", href: "/org-admin/subjects" },
    { icon: Calendar, label: "Timetable & Schedule", href: "/org-admin/timetable" },
    { icon: Users, label: "Teachers & Staff", href: "/org-admin/teachers" },
    { icon: Settings, label: "Institution Profile", href: "/org-admin/settings" },
  ],
  TEACHER: [
    { icon: Home, label: "Dashboard", href: "/org-admin" },
    { icon: ClipboardCheck, label: "Mark Attendance", href: "/org-admin/attendance" },
    { icon: Calendar, label: "My Schedule", href: "/org-admin/timetable" },
    { icon: GraduationCap, label: "My Students", href: "/org-admin/students" },
  ],
};
