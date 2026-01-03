import {
  Home,
  Building2,
  Users,
  BookOpen,
  Calendar,
  BarChart3,
  Settings,
  School,
  GraduationCap,
  UserCog,
  FileText,
  Bell,
  LucideIcon,
} from "lucide-react";

export type NavItem = {
  name: string;
  href: string;
  icon: LucideIcon;
  subRoutes?: NavItem[];
  badge?: string | number;
};

export type Role = "SUPER_ADMIN" | "ORG_ADMIN";


export const NAVIGATION_CONFIG: Record<Role, NavItem[]> = {
  SUPER_ADMIN: [
    {
      name: "Dashboard",
      href: "/super-admin",
      icon: Home,
    },
    {
      name: "Schools",
      href: "/super-admin/schools",
      icon: Building2,
      // subRoutes: [
      //   { name: "All Schools", href: "/super-admin/schools", icon: Building2 },
      //   {
      //     name: "Create School",
      //     href: "/super-admin/schools/new",
      //     icon: Building2,
      //   },
      // ],
    },
    {
      name: "Users",
      href: "/super-admin/users",
      icon: Users,
      // subRoutes: [
      //   { name: "All Users", href: "/super-admin/users", icon: Users },
      //   { name: "Admins", href: "/super-admin/users/admins", icon: UserCog },
      //   {
      //     name: "Teachers",
      //     href: "/super-admin/users/teachers",
      //     icon: GraduationCap,
      //   },
      // ],
    },
    {
      name: "Reports",
      href: "/super-admin/reports",
      icon: BarChart3,
      // subRoutes: [
      //   {
      //     name: "Analytics",
      //     href: "/super-admin/reports/analytics",
      //     icon: BarChart3,
      //   },
      //   {
      //     name: "Activity Log",
      //     href: "/super-admin/reports/activity",
      //     icon: FileText,
      //   },
      //   {
      //     name: "Audit Trail",
      //     href: "/super-admin/reports/audit",
      //     icon: FileText,
      //   },
      // ],
    },
    {
      name: "Settings",
      href: "/super-admin/settings",
      icon: Settings,
      // subRoutes: [
      //   {
      //     name: "General",
      //     href: "/super-admin/settings/general",
      //     icon: Settings,
      //   },
      //   {
      //     name: "Security",
      //     href: "/super-admin/settings/security",
      //     icon: Settings,
      //   },
      //   {
      //     name: "Notifications",
      //     href: "/super-admin/settings/notifications",
      //     icon: Bell,
      //   },
      // ],
    },
  ],

  ORG_ADMIN: [
    {
      name: "Dashboard",
      href: "/org-admin",
      icon: Home,
    },
    {
      name: "Teachers",
      href: "/org-admin/teachers",
      icon: Users,
      subRoutes: [
        { name: "All Teachers", href: "/org-admin/teachers", icon: Users },
        { name: "Add Teacher", href: "/org-admin/teachers/new", icon: Users },
        {
          name: "Attendance",
          href: "/org-admin/teachers/attendance",
          icon: Calendar,
        },
      ],
    },
    {
      name: "Students",
      href: "/org-admin/students",
      icon: GraduationCap,
      subRoutes: [
        {
          name: "All Students",
          href: "/org-admin/students",
          icon: GraduationCap,
        },
        {
          name: "Add Student",
          href: "/org-admin/students/new",
          icon: GraduationCap,
        },
        {
          name: "Attendance",
          href: "/org-admin/students/attendance",
          icon: Calendar,
        },
        {
          name: "Performance",
          href: "/org-admin/students/performance",
          icon: BarChart3,
        },
      ],
    },
    {
      name: "Classes",
      href: "/org-admin/class-divisions",
      icon: BookOpen,
      subRoutes: [
        {
          name: "All Classes",
          href: "/org-admin/class-divisions",
          icon: BookOpen,
        },
        {
          name: "Create Class",
          href: "/org-admin/class-divisions/new",
          icon: BookOpen,
        },
        {
          name: "Sections",
          href: "/org-admin/class-divisions/sections",
          icon: BookOpen,
        },
      ],
    },
    // {
    //   name: "Subjects",
    //   href: "/org-admin/subjects",
    //   icon: BookOpen,
    //   subRoutes: [
    //     { name: "All Subjects", href: "/org-admin/subjects", icon: BookOpen },
    //     {
    //       name: "Add Subject",
    //       href: "/org-admin/subjects/new",
    //       icon: BookOpen,
    //     },
    //     {
    //       name: "Assign Teachers",
    //       href: "/org-admin/subjects/assign",
    //       icon: Users,
    //     },
    //   ],
    // },
    {
      name: "Timetable",
      href: "/org-admin/timetable",
      icon: Calendar,
      subRoutes: [
        {
          name: "View Timetable",
          href: "/org-admin/timetable",
          icon: Calendar,
        },
        {
          name: "Generate",
          href: "/org-admin/timetable/generate",
          icon: Calendar,
        },
        {
          name: "Edit Schedule",
          href: "/org-admin/timetable/edit",
          icon: Calendar,
        },
      ],
    },
    {
      name: "Reports",
      href: "/org-admin/reports",
      icon: BarChart3,
      subRoutes: [
        {
          name: "Academic",
          href: "/org-admin/reports/academic",
          icon: BarChart3,
        },
        {
          name: "Attendance",
          href: "/org-admin/reports/attendance",
          icon: BarChart3,
        },
        {
          name: "Financial",
          href: "/org-admin/reports/financial",
          icon: BarChart3,
        },
      ],
    },
    {
      name: "Settings",
      href: "/org-admin/settings",
      icon: Settings,
      subRoutes: [
        {
          name: "School Profile",
          href: "/org-admin/settings/profile",
          icon: School,
        },
        {
          name: "Academic",
          href: "/org-admin/settings/academic",
          icon: BookOpen,
        },
        { name: "Staff", href: "/org-admin/settings/staff", icon: Users },
        {
          name: "Billing",
          href: "/org-admin/settings/billing",
          icon: FileText,
        },
      ],
    },
  ],
};

export function getNavigationForRole(role: Role): NavItem[] {
  return NAVIGATION_CONFIG[role] || [];
}

export function findActiveNavItem(
  pathname: string,
  navItems: NavItem[]
): NavItem | null {
  for (const item of navItems) {
    if (pathname === item.href || pathname.startsWith(item.href + "/")) {
      return item;
    }
    if (item.subRoutes) {
      const subItem = findActiveNavItem(pathname, item.subRoutes);
      if (subItem) return subItem;
    }
  }
  return null;
}
