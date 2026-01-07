"use client";

import { User } from "@/lib/types/user.types";
import { ChevronDown, School, Bell, HelpCircle } from "lucide-react";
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
import { NAVIGATION_CONFIG, NavItem } from "@/constants/navigation";
import UserProfileHeader from "./user-profile-header";

interface AppSidebarProps {
  user: User;
}

export function AppSidebar({ user }: AppSidebarProps) {
  const pathname = usePathname();
  const [expandedItems, setExpandedItems] = useState<string[]>([]);

  const navItems =
    user?.role === "SUPER_ADMIN"
      ? NAVIGATION_CONFIG.SUPER_ADMIN
      : user?.role === "ORG_ADMIN"
      ? NAVIGATION_CONFIG.ORG_ADMIN
      : [];

  const toggleItem = (href: string) => {
    setExpandedItems((prev) =>
      prev.includes(href)
        ? prev.filter((item) => item !== href)
        : [...prev, href]
    );
  };

  const isItemActive = (item: NavItem) => {
    return (
      pathname === item.href ||
      (item.href !== "/" && pathname.startsWith(item.href))
    );
  };

  return (
    <Sidebar className="border-r border-border bg-background flex flex-col h-full">
      <SidebarHeader className="px-4 py-5 border-b">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="h-10 w-10 rounded-xl bg-linear-to-br from-primary to-primary/70 flex items-center justify-center shadow-lg shadow-primary/20">
              <School className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-background bg-emerald-500" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">Cohort360</h1>
            <p className="text-xs text-muted-foreground">Education Platform</p>
          </div>
        </div>
      </SidebarHeader>

      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full">
          <SidebarContent className="p-3">
            <SidebarMenu>
              {navItems.map((item) => {
                const isActive = isItemActive(item);
                const hasSubRoutes =
                  item.subRoutes && item.subRoutes.length > 0;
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
                        <SidebarMenuItem className="relative">
                          <div
                            className={`flex items-center justify-between w-full p-2.5 rounded-lg transition-all duration-200 hover:bg-accent/50 ${
                              isActive
                                ? "bg-accent text-accent-foreground font-medium"
                                : "text-muted-foreground"
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div
                                className={`p-1.5 rounded-md ${
                                  isActive
                                    ? "bg-primary/10 text-primary"
                                    : "bg-muted/50 text-muted-foreground"
                                }`}
                              >
                                <item.icon className="h-4 w-4" />
                              </div>
                              <span className="font-medium text-sm">
                                {item.name}
                              </span>
                            </div>
                            <ChevronDown
                              className={`h-4 w-4 transition-transform duration-200 ${
                                isExpanded ? "rotate-180" : ""
                              }`}
                            />
                          </div>

                          {isActive && (
                            <div className="absolute left-0 top-1/2 h-6 w-1 bg-primary rounded-r-full -translate-y-1/2" />
                          )}
                        </SidebarMenuItem>
                      </CollapsibleTrigger>

                      <CollapsibleContent className="mt-1 ml-3 pl-6 border-l border-border/30">
                        {item.subRoutes!.map((subItem) => {
                          const isSubActive = pathname === subItem.href;

                          return (
                            <SidebarMenuItem
                              key={subItem.href}
                              className="mb-0.5"
                            >
                              <Link
                                href={subItem.href}
                                className={`flex items-center gap-3 p-2 rounded-lg text-sm transition-all hover:bg-accent/50 ${
                                  isSubActive
                                    ? "bg-accent text-accent-foreground font-medium"
                                    : "text-muted-foreground"
                                }`}
                              >
                                <div
                                  className={`p-1 rounded ${
                                    isSubActive
                                      ? "bg-primary/10 text-primary"
                                      : "bg-transparent text-muted-foreground"
                                  }`}
                                >
                                  <subItem.icon className="h-3.5 w-3.5" />
                                </div>
                                <span className="text-sm">{subItem.name}</span>
                                {subItem.badge && (
                                  <Badge className="ml-auto text-xs px-1.5 py-0 min-w-5">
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
                  <SidebarMenuItem key={item.href} className="relative mb-1">
                    <Link
                      href={item.href}
                      className={`flex items-center gap-3 p-2.5 rounded-lg transition-all duration-200 hover:bg-accent/50 ${
                        isActive
                          ? "bg-accent text-accent-foreground font-medium"
                          : "text-muted-foreground"
                      }`}
                    >
                      <div
                        className={`p-1.5 rounded-md ${
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "bg-muted/50 text-muted-foreground"
                        }`}
                      >
                        <item.icon className="h-4 w-4" />
                      </div>
                      <span className="font-medium text-sm">{item.name}</span>
                      {item.badge && (
                        <Badge className="ml-auto text-xs px-2 py-0 min-w-5">
                          {item.badge}
                        </Badge>
                      )}
                    </Link>

                    {isActive && (
                      <div className="absolute left-0 top-1/2 h-6 w-1 bg-primary rounded-r-full -translate-y-1/2" />
                    )}
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>

            <div className="mt-8">
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3 px-2">
                Quick Actions
              </h3>
              <div className="space-y-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground h-9"
                >
                  <Bell className="h-4 w-4" />
                  Notifications
                  <Badge className="ml-auto text-xs">3</Badge>
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground h-9"
                >
                  <HelpCircle className="h-4 w-4" />
                  Help & Support
                </Button>
              </div>
            </div>
          </SidebarContent>
        </ScrollArea>
      </div>

      <SidebarFooter className="p-3 border-t border-border/50">
        <UserProfileHeader user={user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}
