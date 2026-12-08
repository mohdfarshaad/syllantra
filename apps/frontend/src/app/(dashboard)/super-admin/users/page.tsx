"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/app/providers/AuthProvider";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CreateUserDialog } from "@/components/create-user-dialog";
import { UsersDataTable } from "@/components/users-table";
import { useUsers } from "@/hooks/use-users";
import { getErrorMessage } from "@/lib/api/http";
import { OrganizationAPI } from "@/lib/api/organization";
import type { CreateUserInput, User, UserRole } from "@/lib/types/user.types";
import type { Organization } from "@/lib/types/organization.type";
import { toast } from "sonner";
import { Search } from "lucide-react";

const PAGE_SIZE = 20;

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const {
    users,
    pagination,
    fetchAllUsers,
    createUser,
    toggleUserActive,
    deleteUser,
    loading,
    error,
  } = useUsers();

  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<UserRole | "ALL">("ALL");
  const [organizationFilter, setOrganizationFilter] = useState<string>("ALL");
  const [page, setPage] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadOrganizations = useCallback(async () => {
    try {
      const response = await OrganizationAPI.getAll({ page: 1, limit: 100 });
      setOrganizations(response.organizations);
    } catch {
      // The user table still works without the name lookup.
    }
  }, []);

  const loadUsers = useCallback(async () => {
    await fetchAllUsers({
      page,
      limit: PAGE_SIZE,
      search: search.trim() || undefined,
      role: roleFilter === "ALL" ? undefined : roleFilter,
      organizationId:
        organizationFilter === "ALL" ? undefined : organizationFilter,
    });
  }, [fetchAllUsers, page, search, roleFilter, organizationFilter]);

  useEffect(() => {
    void loadOrganizations();
  }, [loadOrganizations]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadUsers();
    }, 250);

    return () => window.clearTimeout(timer);
  }, [loadUsers]);

  const organizationNames = useMemo(
    () =>
      organizations.reduce<Record<string, string>>((accumulator, organization) => {
        accumulator[organization.id] = organization.title;
        return accumulator;
      }, {}),
    [organizations],
  );

  const organizationOptions = useMemo(
    () => organizations.map((organization) => ({
      id: organization.id,
      title: organization.title,
    })),
    [organizations],
  );

  const handleCreateUser = async (input: CreateUserInput) => {
    setIsSubmitting(true);

    try {
      const created = await createUser(input);

      if (created) {
        toast.success(`${created.fullName} was created`);
        return true;
      }

      toast.error("The account could not be created.");
      return false;
    } catch (createError) {
      toast.error(getErrorMessage(createError, "Unable to create this account."));
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (target: User) => {
    const updated = await toggleUserActive(target);

    if (updated) {
      toast.success(
        `${updated.fullName} is now ${updated.isActive ? "active" : "disabled"}`,
      );
    } else {
      toast.error("Account status could not be changed.");
    }
  };

  const handleDelete = async (target: User) => {
    const confirmed = window.confirm(
      `Delete ${target.fullName}? This cannot be undone.`,
    );

    if (!confirmed) return;

    const deleted = await deleteUser(target.id);

    if (deleted) {
      toast.success(`${target.fullName} was deleted`);
    } else {
      toast.error("Account could not be deleted.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Platform Accounts
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            {pagination
              ? `${pagination.total} account${pagination.total === 1 ? "" : "s"} across every institution`
              : "Every administrator and teacher account"}
          </p>
        </div>

        <CreateUserDialog
          allowedRoles={["ORG_ADMIN", "TEACHER"]}
          organizations={organizationOptions}
          onSubmit={handleCreateUser}
          isSubmitting={isSubmitting}
          triggerText="Create account"
        />
      </div>

      <div className="flex flex-col lg:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by name, username, or email"
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            className="pl-9 h-10 text-xs"
          />
        </div>

        <select
          value={roleFilter}
          onChange={(event) => {
            setPage(1);
            setRoleFilter(event.target.value as UserRole | "ALL");
          }}
          className="h-10 px-3 text-xs rounded-lg border border-input bg-background font-medium"
        >
          <option value="ALL">All roles</option>
          <option value="ORG_ADMIN">Institution admins</option>
          <option value="TEACHER">Teachers</option>
          <option value="SUPER_ADMIN">Super admins</option>
        </select>

        <select
          value={organizationFilter}
          onChange={(event) => {
            setPage(1);
            setOrganizationFilter(event.target.value);
          }}
          className="h-10 px-3 text-xs rounded-lg border border-input bg-background font-medium max-w-[220px]"
        >
          <option value="ALL">All institutions</option>
          {organizations.map((organization) => (
            <option key={organization.id} value={organization.id}>
              {organization.title}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {loading && users.length === 0 ? (
        <div className="text-center p-8 text-sm text-muted-foreground">
          Loading accounts...
        </div>
      ) : (
        <UsersDataTable
          users={users}
          pagination={
            pagination ?? { total: users.length, page: 1, limit: PAGE_SIZE, totalPages: 1 }
          }
          organizationNames={organizationNames}
          currentUserId={currentUser?.id}
          onToggleActive={(target) => void handleToggleActive(target)}
          onDelete={(target) => void handleDelete(target)}
        />
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs">
          <Button
            variant="outline"
            size="sm"
            className="text-xs"
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Previous
          </Button>
          <span className="text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="text-xs"
            disabled={page >= pagination.totalPages || loading}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
