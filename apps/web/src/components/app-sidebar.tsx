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
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarRail,
} from "./ui/sidebar";

interface AppSidebarProps {
  user: User;
}

// Navigation items for each role
const superAdminNav = [
  { name: "Dashboard", href: "/super-admin", icon: Home },
  { name: "Schools", href: "/super-admin/schools", icon: Building2 },
  { name: "Settings", href: "/super-admin/settings", icon: Settings },
];

const orgAdminNav = [
  { name: "Dashboard", href: "/org-admin", icon: Home },
  { name: "Teachers", href: "/org-admin/teachers", icon: Users },
  { name: "Students", href: "/org-admin/students", icon: Users },
  { name: "Classes", href: "/org-admin/class-divisions", icon: BookOpen },
  { name: "Subjects", href: "/org-admin/subjects", icon: BookOpen },
  { name: "Timetable", href: "/org-admin/timetable", icon: Calendar },
  { name: "Reports", href: "/org-admin/reports", icon: BarChart3 },
  { name: "Settings", href: "/org-admin/settings", icon: Settings },
];

export function AppSidebar({ user }: AppSidebarProps) {
  const pathname = usePathname();

  console.log("User Recived on App Sidebar", user.role);

  // Get navigation based on user role
  const navItems = user?.role === "SUPER_ADMIN" ? superAdminNav : orgAdminNav;

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-3">
          <School className="h-6 w-6 text-primary" />
          <span className="text-lg font-semibold">Cohort360</span>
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
