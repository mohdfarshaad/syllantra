"use client";

import { User } from "@/lib/types/user.types";
import { SidebarProvider } from "./ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { DashboardHeader } from "./dashbaord-header";

interface DashboardShellProps {
  user: User;
  children: React.ReactNode;
}

export function DashboardShell({ user, children }: DashboardShellProps) {
  return (
    <SidebarProvider>
      <div className="flex h-screen overflow-hidden w-screen">
        {/* Dynamic Sidebar based on user role */}
        <AppSidebar user={user} />

        {/* Main content area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Dynamic Header based on user role */}
          <DashboardHeader user={user} />

          {/* Page content */}
          <main className="flex-1 overflow-auto p-6 bg-muted/50">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
