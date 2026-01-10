import { User } from "@/lib/types/user.types";
import { Badge, Users } from "lucide-react";
import React from "react";

interface UserProfileHeaderProps {
  user: User;
}

function UserProfileHeader({ user }: UserProfileHeaderProps) {
  return (
    <div className="px-4 py-3 border-b">
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-full bg-linear-to-br from-primary/20 to-primary/10 flex items-center justify-center border">
          <div className="text-primary font-semibold text-sm"></div>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{user.fullName}</p>
          <div className="flex items-center gap-1">
            <Users className="h-3 w-3 text-muted-foreground" />
            <p className="text-xs text-muted-foreground truncate">
              {user.role}
            </p>
          </div>
        </div>
        <Badge className="text-xs px-2 py-0.5">Pro</Badge>
      </div>
    </div>
  );
}

export default UserProfileHeader;
