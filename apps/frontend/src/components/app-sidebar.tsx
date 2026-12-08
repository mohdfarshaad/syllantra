"use client";

import { User } from "@/lib/types/user.types";
import { ChevronDown, ClipboardCheck, GraduationCap, Sparkles } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarRail,
  SidebarFooter,
} from "./ui/sidebar";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { ScrollArea } from "./ui/scroll-area";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "./ui/collapsible";
import { getNavigationForRole, NavItem, Role } from "@/constants/navigation";
import UserProfileHeader from "./user-profile-header";
import { BrandLogo } from "./brand-logo";
import { useOrgData } from "@/app/providers/OrgDataProvider";

interface AppSidebarProps {
  user: User;
}

export function AppSidebar({ user }: AppSidebarProps) {
  const pathname = usePathname();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);
  const { organization } = useOrgData();

  const role = (user?.role as Role) || "ORG_ADMIN";
  const navItems = getNavigationForRole(role);

  const toggleItem = (href: string) => {
    setExpandedItems((prev) =>
      prev.includes(href)
        ? prev.filter((item) => item !== href)
        : [...prev, href]
    );
  };

  const isItemActive = (item: NavItem) => {
    if (item.href === "/org-admin" || item.href === "/super-admin") {
      return pathname === item.href;
    }
    return pathname === item.href || pathname.startsWith(item.href + "/");
  };

  return (
    <Sidebar className="border-r border-border/80 bg-card/60 backdrop-blur-sm flex flex-col h-full select-none">
      <SidebarHeader className="px-4 py-4 border-b border-border/60">
        <div className="flex flex-col gap-2">
          <BrandLogo size="md" href={role === "SUPER_ADMIN" ? "/super-admin" : "/org-admin"} />
          {role !== "SUPER_ADMIN" && organization && (
            <div className="flex items-center justify-between text-xs px-2 py-1.5 rounded-md bg-muted/60 text-muted-foreground border border-border/40">
              <span
                className="font-medium truncate max-w-[170px]"
                title={organization.title}
              >
                {organization.title}
              </span>
              {organization.academicYear && (
                <span className="text-[10px] uppercase font-bold tracking-wider px-1 rounded bg-primary/10 text-primary">
                  {organization.academicYear}
                </span>
              )}
            </div>
          )}
        </div>
      </SidebarHeader>

      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <SidebarContent className="p-3">
            <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider px-2.5 mb-2">
              Main Menu
            </div>
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = isItemActive(item);
                const hasSubRoutes = item.subRoutes && item.subRoutes.length > 0;
                const isExpanded = expandedItems.includes(item.href);

                if (hasSubRoutes) {
                  return (
                    <Collapsible
                      key={item.href}
                      open={isExpanded}
                      onOpenChange={() => toggleItem(item.href)}
                      className="mb-1"
                    >
                      <CollapsibleTrigger asChild>
                        <SidebarMenuItem className="relative cursor-pointer">
                          <div
                            className={`flex items-center justify-between w-full p-2 rounded-lg transition-all duration-150 hover:bg-accent/60 ${
                              isActive
                                ? "bg-accent/80 text-accent-foreground font-semibold"
                                : "text-muted-foreground"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`p-1.5 rounded-md ${
                                  isActive
                                    ? "bg-primary text-primary-foreground shadow-xs"
                                    : "bg-muted/70 text-muted-foreground"
                                }`}
                              >
                                <item.icon className="h-4 w-4" />
                              </div>
                              <span className="text-sm">{item.name}</span>
                            </div>
                            <ChevronDown
                              className={`h-3.5 w-3.5 transition-transform duration-200 ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
                          </div>
                          {isActive && (
                            <div className="absolute left-0 top-1/2 h-5 w-1 bg-primary rounded-r-full -translate-y-1/2" />
                          )}
                        </SidebarMenuItem>
                      </CollapsibleTrigger>

                      <CollapsibleContent className="mt-1 ml-3 pl-4 border-l border-border/60 space-y-0.5">
                        {item.subRoutes!.map((subItem) => {
                          const isSubActive = pathname === subItem.href;

                          return (
                            <SidebarMenuItem key={subItem.href}>
                              <Link
                                href={subItem.href}
                                className={`flex items-center gap-2.5 p-2 rounded-md text-xs transition-all hover:bg-accent/60 ${
                                  isSubActive
                                    ? "bg-accent text-accent-foreground font-semibold"
                                    : "text-muted-foreground"
                                }`}
                              >
                                <subItem.icon className="h-3.5 w-3.5 shrink-0" />
                                <span className="truncate">{subItem.name}</span>
                                {subItem.badge && (
                                  <Badge variant="outline" className="ml-auto text-[10px] px-1.5 py-0 h-4">
                                    {subItem.badge}
                                  </Badge>
                                )}
                              </Link>
                            </SidebarMenuItem>
                          );
                        })}
                      </CollapsibleContent>
                    </Collapsible>
                  );
                }

                return (
                  <SidebarMenuItem key={item.href} className="relative mb-0.5">
                    <Link
                      href={item.href}
                      className={`flex items-center gap-2.5 p-2 rounded-lg transition-all duration-150 hover:bg-accent/60 ${
                        isActive
                          ? "bg-primary/10 text-primary font-semibold"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <div
                        className={`p-1.5 rounded-md transition-colors ${
                          isActive
                            ? "bg-primary text-primary-foreground shadow-xs"
                            : "bg-muted/70 text-muted-foreground"
                        }`}
                      >
                        <item.icon className="h-4 w-4" />
                      </div>
                      <span className="text-sm font-medium">{item.name}</span>
                      {item.badge && (
                        <Badge
                          variant="secondary"
                          className="ml-auto text-[10px] font-semibold px-1.5 py-0 h-4 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-none"
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </Link>

                    {isActive && (
                      <div className="absolute left-0 top-1/2 h-5 w-1 bg-primary rounded-r-full -translate-y-1/2" />
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>

            {role !== "SUPER_ADMIN" && (
              <div className="mt-6 pt-4 border-t border-border/50">
                <div className="flex items-center justify-between px-2 mb-2">
                  <h3 className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                    Quick Actions
                  </h3>
                  <Sparkles className="h-3 w-3 text-amber-500" />
                </div>
                <div className="space-y-1">
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="w-full justify-start gap-2.5 text-xs h-8 text-muted-foreground hover:text-foreground"
                  >
                    <Link href="/org-admin/attendance">
                      <ClipboardCheck className="h-3.5 w-3.5 text-indigo-500" />
                      Mark Attendance
                    </Link>
                  </Button>
                  {role === "ORG_ADMIN" && (
                    <Button
                      asChild
                      variant="ghost"
                      size="sm"
                      className="w-full justify-start gap-2.5 text-xs h-8 text-muted-foreground hover:text-foreground"
                    >
                      <Link href="/org-admin/students">
                        <GraduationCap className="h-3.5 w-3.5 text-emerald-500" />
                        Enroll Student
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            )}
          </SidebarContent>
        </ScrollArea>
      </div>

      <SidebarFooter className="p-3 border-t border-border/60">
        <UserProfileHeader user={user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
