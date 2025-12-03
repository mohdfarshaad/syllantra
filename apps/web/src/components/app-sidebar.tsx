"use client";


import { User } from "@/lib/types/user.types";
import {
  Building2,
  Home,
  Settings,
  Users,
  BookOpen,
  Calendar,
  BarChart3,
  School,
  Sidebar,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { SidebarContent, SidebarHeader, SidebarMenu, SidebarMenuItem, SidebarRail } from "./ui/sidebar";

interface AppSidebarProps {
  user: User;
}

// Navigation items for each role
const superAdminNav = [
  { name: "Dashboard", href: "/dashboard/super-admin", icon: Home },
  { name: "Schools", href: "/dashboard/super-admin/schools", icon: Building2 },
  { name: "Users", href: "/dashboard/super-admin/users", icon: Users },
  { name: "Settings", href: "/dashboard/super-admin/settings", icon: Settings },
];

const orgAdminNav = [
  { name: "Dashboard", href: "/dashboard/org-admin", icon: Home },
  { name: "Teachers", href: "/dashboard/org-admin/teachers", icon: Users },
  { name: "Students", href: "/dashboard/org-admin/students", icon: Users },
  { name: "Classes", href: "/dashboard/org-admin/classes", icon: BookOpen },
  { name: "Subjects", href: "/dashboard/org-admin/subjects", icon: BookOpen },
  { name: "Timetable", href: "/dashboard/org-admin/timetable", icon: Calendar },
  { name: "Reports", href: "/dashboard/org-admin/reports", icon: BarChart3 },
  { name: "Settings", href: "/dashboard/org-admin/settings", icon: Settings },
];

export function AppSidebar({ user }: AppSidebarProps) {
  const pathname = usePathname();

  // Get navigation based on user role
  const navItems = user.role === "SUPER_ADMIN" ? superAdminNav : orgAdminNav;

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-3">
          <School className="h-6 w-6 text-primary" />
          <span className="text-lg font-semibold">EduManage</span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));

            return (
              <SidebarMenuItem key={item.href}>
                <Link
                  href={item.href}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all hover:bg-accent ${
                    isActive
                      ? "bg-accent text-accent-foreground font-medium"
                      : "text-muted-foreground"
                  }`}
                >
                  <item.icon className="h-4 w-4" />
                  <span>{item.name}</span>
                </Link>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>

      <SidebarRail />
    </Sidebar>
  );
}
