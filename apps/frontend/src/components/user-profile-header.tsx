"use client";

import { User } from "@/lib/types/user.types";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/app/providers/AuthProvider";
import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import React from "react";
import { roleLabel } from "@/lib/auth/role-home";

interface UserProfileHeaderProps {
  user: User;
}

function UserProfileHeader({ user }: UserProfileHeaderProps) {
  const { logout } = useAuth();
  const router = useRouter();

  const getInitials = (name: string) => {
    if (!name) return "U";
    return name
      .split(" ")
      .map((part) => part[0])
      .slice(0, 2)
      .join("")
      .toUpperCase();
  };

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  return (
    <div className="flex flex-col gap-2 p-1">
      <div className="flex items-center gap-3">
        <div className="h-9 w-9 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary font-bold text-xs shrink-0">
          {getInitials(user.fullName)}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold truncate leading-tight text-foreground">
            {user.fullName}
          </p>
          <p className="text-[11px] text-muted-foreground truncate leading-tight mt-0.5">
            {user.email}
          </p>
        </div>
        <Badge
          variant="outline"
          className="text-[10px] px-1.5 py-0 h-4 shrink-0 font-normal"
        >
          {roleLabel(user.role)}
        </Badge>
      </div>

      <div className="flex items-center justify-end pt-1 border-t border-border/40 text-[11px]">
        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-1 text-[11px] text-red-500 hover:text-red-600 font-medium cursor-pointer"
          title="Sign out"
        >
          <LogOut className="h-3 w-3" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
}

export default UserProfileHeader;
