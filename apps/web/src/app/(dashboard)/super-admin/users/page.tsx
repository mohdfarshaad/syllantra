"use client";

import { useEffect, useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { CreateUserDialog } from "@/components/create-user-dialog";
import { UsersDataTable } from "@/components/users-table";
import { useUsers } from "@/hooks/use-users";
import { UserRole } from "@/lib/types/user.types";
import { toast } from "sonner";

export default function UsersPage() {
  const { users, fetchAllUsers, createUser, loading } = useUsers();
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchAllUsers();
  },[]);

  const rows = useMemo(() => {
    if (!users) return [];
    return users
      .filter((u) => u.role === UserRole.ORG_ADMIN)
      .filter(
        (u) =>
          u.username.toLowerCase().includes(search.toLowerCase()) ||
          u.email.toLowerCase().includes(search.toLowerCase())
      );
  }, [users, search]);

  const handleCreateUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    const form = new FormData(e.currentTarget);
    const fullName = form.get("name") as string;
    const email = form.get("email") as string;
    const username = form.get("username") as string;
    const role = form.get("role") as UserRole;

    if (!(fullName && email && username && role)) {
      toast.error("All fields are required");
      setIsSubmitting(false);
      return;
    }

    try {
      setIsSubmitting(true);
      await createUser({ fullName, email, username, role });
      toast.success("User created successfully");
    } catch (err) {
      console.error(err);
      toast.error("Failed to create user");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading && !users) {
    return <div className="flex justify-center p-8">Loading users...</div>;
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <Input
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
        <CreateUserDialog
          allowedRoles={[UserRole.ORG_ADMIN]}
          onSubmit={handleCreateUser}
          isSubmitting={isSubmitting}
          triggerText={isSubmitting ? "Creating..." : "Create User"}
        />
      </div>

      {rows.length > 0 ? (
        <UsersDataTable users={rows} />
      ) : (
        <div className="text-center p-8 border rounded-lg">
          {search
            ? "No users match your search"
            : "No users found. Create one!"}
        </div>
      )}
    </div>
  );
}
