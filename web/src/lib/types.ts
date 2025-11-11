// src/lib/types.ts

import { LucideIcon } from "lucide-react";

export type UserRole = "admin" | "teacher" | "organization";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status?: "Active" | "Inactive";
  avatarInitials?: string;
}

export interface MenuItem {
  icon: LucideIcon;
  label: string;
  href: string;
  key?: string; // Optional key if needed for unique identification
}

export interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  color: "blue" | "green" | "purple" | "orange" | "red"; // Specific tailwind colors
  change?: string;
  positive?: boolean;
}

export interface ActivityItem {
  action: string;
  time: string;
  icon: LucideIcon;
}

export interface QuickActionItem {
  label: string;
  icon: LucideIcon;
  href: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  studentsCount: number;
  imageUrl?: string;
  color?: string; // For analytics chart representation
}

export interface Student {
  id: string;
  name: string;
  email: string;
  enrolledCourses: number;
  completedCourses: number;
  avgScore: number;
  avatarInitials: string;
}

export interface Assignment {
  id: string;
  title: string;
  course: string;
  due: string;
  submissions: number;
  total: number;
}

export interface ScheduleEvent {
  day?: string; // For weekly schedule
  time: string;
  title: string;
  type: string;
  date?: string; // For upcoming events
  color?: "red" | "blue" | "green" | "orange"; // Specific tailwind colors
}

// Auth-related types
export interface AuthContextType {
  user: { role: UserRole } | null;
  loading: boolean;
  login: (
    email: string,
    password: string,
    role: UserRole
  ) => Promise<{ success: boolean; error?: string }>;
  register: (formData: any) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}
