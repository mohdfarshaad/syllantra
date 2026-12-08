"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import {
  Bell,
  User as UserIcon,
  LogOut,
  Settings,
  CalendarDays,
  ClipboardCheck,
} from "lucide-react";
import { User } from "@/lib/types/user.types";
import { useAuth } from "@/app/providers/AuthProvider";
import { SidebarTrigger } from "./ui/sidebar";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import { useOrgData } from "@/app/providers/OrgDataProvider";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { roleLabel } from "@/lib/auth/role-home";
import { BRAND } from "@/config/brand";
import { ThemeToggle } from "./theme-toggle";

interface DashboardHeaderProps {
  user: User;
}

export function DashboardHeader({ user }: DashboardHeaderProps) {
  const { logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const { organization, stats } = useOrgData();
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const getPageInfo = () => {
    if (pathname.includes("/attendance"))
      return { title: "Attendance Management", section: "Academic" };
    if (pathname.includes("/students"))
      return { title: "Student Directory", section: "Academic" };
    if (pathname.includes("/teachers"))
      return { title: "Teachers & Staff", section: "Organization" };
    if (pathname.includes("/class-divisions"))
      return { title: "Classes & Divisions", section: "Academic" };
    if (pathname.includes("/subjects"))
      return { title: "Subjects & Courses", section: "Academic" };
    if (pathname.includes("/timetable"))
      return { title: "Timetable & Schedule", section: "Academic" };
    if (pathname.includes("/reports"))
      return { title: "Attendance Reports", section: "Academic" };
    if (pathname.includes("/profile"))
      return { title: "My Profile", section: "Account" };
    if (pathname.includes("/super-admin/schools"))
      return { title: "Institutions Directory", section: "System" };
    if (pathname.includes("/super-admin/users"))
      return { title: "System Users", section: "System" };
    if (pathname.includes("/super-admin/settings"))
      return { title: "Platform Settings", section: "System" };
    if (pathname.includes("/settings"))
      return { title: "Institution Profile & Settings", section: "Administration" };
    if (pathname.includes("/super-admin"))
      return { title: "Super Admin Console", section: "System" };
    return { title: "Institution Dashboard", section: "Overview" };
  };

  const { title, section } = getPageInfo();

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  const isSuperAdmin = user.role === "SUPER_ADMIN";
  const attendance = stats?.todayAttendance;

  return (
    <>
      <header className="flex h-16 items-center justify-between border-b border-border/70 bg-card/50 backdrop-blur-md px-6 sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <div className="flex flex-col">
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span>
                {isSuperAdmin
                  ? `${BRAND.name} Platform`
                  : organization?.title ?? BRAND.name}
              </span>
              <span>/</span>
              <span>{section}</span>
            </div>
            <h1 className="text-base font-bold text-foreground tracking-tight">
              {title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 rounded-lg border border-border/50 bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground">
            <CalendarDays className="h-3.5 w-3.5" />
            <span>
              {new Date().toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
          </div>

          <ThemeToggle />

          <Button
            variant="ghost"
            size="icon"
            className="relative h-9 w-9 cursor-pointer"
            onClick={() => setNotificationsOpen(true)}
            title="Today's attendance summary"
          >
            <Bell className="h-4 w-4 text-muted-foreground" />
            {attendance && attendance.total > 0 && (
              <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-emerald-500" />
            )}
          </Button>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                className="flex items-center gap-2.5 h-9 px-2 hover:bg-accent/60 cursor-pointer"
              >
                <div className="h-7 w-7 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-xs font-bold">
                  {user.fullName?.charAt(0) || "U"}
                </div>
                <div className="hidden lg:flex flex-col text-left">
                  <span className="text-xs font-semibold leading-tight">
                    {user.fullName}
                  </span>
                  <span className="text-[10px] text-muted-foreground leading-tight">
                    {roleLabel(user.role)}
                  </span>
                </div>
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuLabel>
                <div className="flex flex-col space-y-1">
                  <p className="text-xs font-semibold">{user.fullName}</p>
                  <p className="text-[11px] text-muted-foreground">{user.email}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        user.isActive ? "bg-emerald-500" : "bg-amber-500"
                      }`}
                    />
                    <span className="text-[10px] font-medium text-muted-foreground">
                      {user.isActive ? "Active account" : "Inactive account"}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>

              <DropdownMenuSeparator />

              <DropdownMenuItem asChild>
                <Link
                  href={
                    isSuperAdmin
                      ? "/super-admin/profile"
                      : "/org-admin/profile"
                  }
                  className="cursor-pointer"
                >
                  <UserIcon className="h-4 w-4 mr-2 text-muted-foreground" />
                  My Profile
                </Link>
              </DropdownMenuItem>

              {(isSuperAdmin || user.role === "ORG_ADMIN") && (
                <DropdownMenuItem asChild>
                  <Link
                    href={
                      isSuperAdmin
                        ? "/super-admin/settings"
                        : "/org-admin/settings"
                    }
                    className="cursor-pointer"
                  >
                    <Settings className="h-4 w-4 mr-2 text-muted-foreground" />
                    {isSuperAdmin
                      ? "Platform Settings"
                      : "Institution Settings"}
                  </Link>
                </DropdownMenuItem>
              )}

              <DropdownMenuSeparator />

              <DropdownMenuItem
                onClick={handleLogout}
                className="text-red-600 focus:text-red-600 focus:bg-red-50 dark:focus:bg-red-950/20 cursor-pointer"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>

      <Dialog open={notificationsOpen} onOpenChange={setNotificationsOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Bell className="h-4 w-4 text-primary" />
              Today&apos;s Attendance
            </DialogTitle>
            <DialogDescription className="text-xs">
              {isSuperAdmin
                ? "Sign in to an institution workspace for attendance details."
                : "Live figures recorded for your institution today."}
            </DialogDescription>
          </DialogHeader>

          {attendance ? (
            <div className="space-y-3">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "Present", value: attendance.present, tone: "text-emerald-600" },
                  { label: "Absent", value: attendance.absent, tone: "text-red-600" },
                  { label: "Late", value: attendance.late, tone: "text-amber-600" },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-lg border border-border/60 bg-muted/30 p-3 text-center"
                  >
                    <p className={`text-xl font-bold ${item.tone}`}>{item.value}</p>
                    <p className="text-[11px] text-muted-foreground">{item.label}</p>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2 text-xs">
                <span className="flex items-center gap-1.5 text-muted-foreground">
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Records marked today
                </span>
                <span className="font-semibold">
                  {attendance.total} · {attendance.percentage}% present
                </span>
              </div>

              {!isSuperAdmin && (
                <Button asChild className="w-full" size="sm">
                  <Link
                    href="/org-admin/attendance"
                    onClick={() => setNotificationsOpen(false)}
                  >
                    Open attendance workspace
                  </Link>
                </Button>
              )}
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-border p-4 text-sm text-muted-foreground">
              No attendance has been recorded today yet.
            </p>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
