"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Pagination, User, UserRole } from "@/lib/types/user.types";

interface UsersDataTableProps {
  users: User[];
  pagination: Pagination;
  organizationNames?: Record<string, string>;
  currentUserId?: string;
  onToggleActive?: (user: User) => void;
  onDelete?: (user: User) => void;
}

const ROLE_LABELS: Record<UserRole, string> = {
  SUPER_ADMIN: "Super Admin",
  ORG_ADMIN: "Institution Admin",
  TEACHER: "Teacher",
};

const ROLE_STYLES: Record<UserRole, string> = {
  SUPER_ADMIN: "bg-purple-100 text-purple-800 dark:bg-purple-950 dark:text-purple-200",
  ORG_ADMIN: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200",
  TEACHER: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200",
};

export function UsersDataTable({
  users,
  pagination,
  organizationNames,
  currentUserId,
  onToggleActive,
  onDelete,
}: UsersDataTableProps) {
  return (
    <div className="rounded-md border">
      <Table>
        <TableCaption>
          {pagination.total} account{pagination.total === 1 ? "" : "s"} in total
        </TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[220px]">Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Username</TableHead>
            <TableHead>Institution</TableHead>
            <TableHead>Role</TableHead>
            <TableHead>Status</TableHead>
            {(onToggleActive || onDelete) && (
              <TableHead className="text-right">Actions</TableHead>
            )}
          </TableRow>
        </TableHeader>
        <TableBody>
          {users.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={onToggleActive || onDelete ? 7 : 6}
                className="text-center text-sm text-muted-foreground py-8"
              >
                No accounts match this view yet.
              </TableCell>
            </TableRow>
          ) : (
            users.map((user) => {
              const isSelf = user.id === currentUserId;

              return (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">
                    {user.fullName}
                    {isSelf && (
                      <span className="ml-2 text-[10px] uppercase text-muted-foreground">
                        you
                      </span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs">{user.email}</TableCell>
                  <TableCell className="text-xs font-mono">{user.username}</TableCell>
                  <TableCell className="text-xs">
                    {user.organizationId
                      ? organizationNames?.[user.organizationId] ?? "—"
                      : "Platform"}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`px-2 py-1 rounded-full text-[10px] font-semibold ${ROLE_STYLES[user.role]}`}
                    >
                      {ROLE_LABELS[user.role]}
                    </span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={user.isActive ? "default" : "secondary"}>
                      {user.isActive ? "Active" : "Disabled"}
                    </Badge>
                  </TableCell>
                  {(onToggleActive || onDelete) && (
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        {onToggleActive && (
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={isSelf}
                            onClick={() => onToggleActive(user)}
                          >
                            {user.isActive ? "Disable" : "Activate"}
                          </Button>
                        )}
                        {onDelete && (
                          <Button
                            size="sm"
                            variant="destructive"
                            disabled={isSelf}
                            onClick={() => onDelete(user)}
                          >
                            Delete
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  )}
                </TableRow>
              );
            })
          )}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={onToggleActive || onDelete ? 7 : 6}>
              Page {pagination.page} of {Math.max(pagination.totalPages, 1)} ·{" "}
              {pagination.limit} per page
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}
