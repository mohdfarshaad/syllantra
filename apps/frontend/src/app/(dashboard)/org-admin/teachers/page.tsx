"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useOrgData } from "@/app/providers/OrgDataProvider";
import { useUsers } from "@/hooks/use-users";
import { getErrorMessage } from "@/lib/api/http";
import type { CreateUserInput, UpdateUserInput, User } from "@/lib/types/user.types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import {
  Users,
  Plus,
  Search,
  MoreVertical,
  Edit,
  Trash2,
  Mail,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from "lucide-react";

const PAGE_SIZE = 10;
const MIN_PASSWORD_LENGTH = 8;

type TeacherFormValues = {
  fullName: string;
  username: string;
  email: string;
  password: string;
};

const EMPTY_FORM: TeacherFormValues = {
  fullName: "",
  username: "",
  email: "",
  password: "",
};

export default function TeachersPage() {
  const { refresh } = useOrgData();
  const {
    users: teachers,
    pagination,
    fetchAllUsers,
    createUser,
    updateUser,
    toggleUserActive,
    deleteUser,
    loading,
    error,
  } = useUsers();

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<User | null>(null);
  const [form, setForm] = useState<TeacherFormValues>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const load = useCallback(async () => {
    await fetchAllUsers({
      page,
      limit: PAGE_SIZE,
      role: "TEACHER",
      search: search.trim() || undefined,
    });
  }, [fetchAllUsers, page, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 250);

    return () => window.clearTimeout(timer);
  }, [load]);

  const update = <K extends keyof TeacherFormValues>(
    key: K,
    value: TeacherFormValues[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (teacher: User) => {
    setEditing(teacher);
    setForm({
      fullName: teacher.fullName,
      username: teacher.username,
      email: teacher.email,
      password: "",
    });
    setFormOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (
      !form.fullName.trim() ||
      !form.username.trim() ||
      !form.email.trim()
    ) {
      toast.error("Name, username, and email are required.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (editing) {
        const payload: UpdateUserInput = {
          fullName: form.fullName.trim(),
          username: form.username.trim(),
          email: form.email.trim(),
        };
        const updated = await updateUser(editing.id, payload);

        if (!updated) {
          toast.error("The teacher record could not be updated.");
          return;
        }

        toast.success(`${updated.fullName}'s details were updated`);
      } else {
        if (form.password.length < MIN_PASSWORD_LENGTH) {
          toast.error(
            `Choose a password with at least ${MIN_PASSWORD_LENGTH} characters.`,
          );
          return;
        }

        const payload: CreateUserInput = {
          fullName: form.fullName.trim(),
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password,
          role: "TEACHER",
        };
        const created = await createUser(payload);

        if (!created) {
          toast.error("The teacher account could not be created.");
          return;
        }

        toast.success(`${created.fullName} was added to your faculty`);
        setPage(1);
      }

      setFormOpen(false);
      setEditing(null);
      await load();
      void refresh();
    } catch (submitError) {
      toast.error(
        getErrorMessage(
          submitError,
          editing
            ? "Unable to update this teacher"
            : "Unable to create this teacher",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleActive = async (teacher: User) => {
    const updated = await toggleUserActive(teacher);

    if (!updated) {
      toast.error("Account status could not be changed.");
      return;
    }

    toast.success(
      `${updated.fullName} is now ${updated.isActive ? "active" : "disabled"}`,
    );
    void refresh();
  };

  const handleDelete = async (teacher: User) => {
    const confirmed = window.confirm(
      `Delete ${teacher.fullName}? Their timetable assignments must be reassigned first.`,
    );

    if (!confirmed) return;

    const deleted = await deleteUser(teacher.id);

    if (!deleted) {
      toast.error("Teacher account could not be deleted.");
      return;
    }

    toast.success(`${teacher.fullName} was removed`);
    await load();
    void refresh();
  };

  const totalTeachers = pagination?.total ?? teachers.length;

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Teachers &amp; Staff
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Manage the teacher accounts that sign in to your institution and appear
            in the timetable.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void load()}
            disabled={loading}
            className="text-xs h-9"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            onClick={openCreate}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs h-9 shadow-sm cursor-pointer"
          >
            <Plus className="h-4 w-4 mr-1.5" />
            Add Teacher
          </Button>
        </div>
      </div>

      <Card className="border-border/80 shadow-xs">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search teachers by name, username, or email..."
                value={search}
                onChange={(event) => {
                  setPage(1);
                  setSearch(event.target.value);
                }}
                className="pl-8 h-9 text-xs bg-background"
              />
            </div>

            {search && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                className="h-9 text-xs text-muted-foreground"
              >
                Clear
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      <Card className="border-border/80 shadow-xs">
        <CardHeader className="py-3 px-4 border-b flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-bold">Faculty Roster</CardTitle>
            <CardDescription className="text-xs">
              {loading && teachers.length === 0
                ? "Loading teachers..."
                : `${totalTeachers} teacher${totalTeachers === 1 ? "" : "s"} in your institution`}
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-xs">
            Page {pagination?.page ?? 1} of {Math.max(pagination?.totalPages ?? 1, 1)}
          </Badge>
        </CardHeader>

        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/50 border-b text-muted-foreground uppercase text-[10px] font-semibold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Teacher</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Last Sign-in</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {teachers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-muted-foreground">
                      {loading
                        ? "Loading teachers..."
                        : "No teachers match this view yet."}
                    </td>
                  </tr>
                ) : (
                  teachers.map((teacher) => (
                    <tr
                      key={teacher.id}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center shrink-0">
                            {teacher.fullName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-foreground text-xs">
                              {teacher.fullName}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              @{teacher.username}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <p className="text-[11px] font-medium text-foreground flex items-center gap-1">
                          <Mail className="h-3 w-3 text-muted-foreground" />
                          {teacher.email}
                        </p>
                      </td>
                      <td className="py-3 px-4">
                        <span className="px-2 py-1 rounded-full text-[10px] font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                          Teacher
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge
                          variant="secondary"
                          className={
                            teacher.isActive
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300"
                              : "bg-gray-100 text-gray-800"
                          }
                        >
                          {teacher.isActive ? "Active" : "Disabled"}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {teacher.lastLoginAt
                          ? new Date(teacher.lastLoginAt).toLocaleDateString(
                              undefined,
                              {
                                year: "numeric",
                                month: "short",
                                day: "numeric",
                              },
                            )
                          : "Never"}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 cursor-pointer"
                            >
                              <MoreVertical className="h-3.5 w-3.5 text-muted-foreground" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-40">
                            <DropdownMenuItem
                              onClick={() => openEdit(teacher)}
                              className="cursor-pointer"
                            >
                              <Edit className="h-3.5 w-3.5 mr-2" />
                              Edit Details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => void handleToggleActive(teacher)}
                              className="cursor-pointer"
                            >
                              {teacher.isActive ? (
                                <>
                                  <XCircle className="h-3.5 w-3.5 mr-2 text-amber-500" />
                                  Disable
                                </>
                              ) : (
                                <>
                                  <CheckCircle2 className="h-3.5 w-3.5 mr-2 text-emerald-500" />
                                  Activate
                                </>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() => void handleDelete(teacher)}
                              className="text-red-600 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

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

      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          setFormOpen(open);
          if (!open) setEditing(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Users className="h-4 w-4 text-indigo-600" />
              {editing ? "Edit Teacher" : "Add Teacher"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {editing
                ? `Update the account details for ${editing.fullName}.`
                : "Create the account this teacher will use to sign in."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-3 pt-2">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                Full Name *
              </label>
              <Input
                required
                maxLength={120}
                placeholder="e.g. Dr. Arthur Vance"
                value={form.fullName}
                onChange={(event) => update("fullName", event.target.value)}
                className="h-8 text-xs"
                disabled={isSubmitting}
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Username *
                </label>
                <Input
                  required
                  minLength={3}
                  maxLength={60}
                  autoComplete="off"
                  placeholder="e.g. arthur.vance"
                  value={form.username}
                  onChange={(event) => update("username", event.target.value)}
                  className="h-8 text-xs font-mono"
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Email *
                </label>
                <Input
                  required
                  type="email"
                  autoComplete="off"
                  placeholder="vance@institution.edu"
                  value={form.email}
                  onChange={(event) => update("email", event.target.value)}
                  className="h-8 text-xs"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            {!editing && (
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Temporary Password *
                </label>
                <Input
                  required
                  type="password"
                  autoComplete="new-password"
                  minLength={MIN_PASSWORD_LENGTH}
                  maxLength={72}
                  placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                  value={form.password}
                  onChange={(event) => update("password", event.target.value)}
                  className="h-8 text-xs font-mono"
                  disabled={isSubmitting}
                />
                <p className="text-[10px] text-muted-foreground">
                  Share this password with the teacher so they can sign in and
                  change it from their profile.
                </p>
              </div>
            )}

            <DialogFooter className="pt-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFormOpen(false)}
                className="text-xs"
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs"
                disabled={isSubmitting}
              >
                {isSubmitting
                  ? "Saving..."
                  : editing
                    ? "Save Changes"
                    : "Create Teacher"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
