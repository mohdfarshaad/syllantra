"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useOrgData } from "@/app/providers/OrgDataProvider";
import { ClassDivisionsAPI } from "@/lib/api/class-divisions";
import { getErrorMessage } from "@/lib/api/http";
import type {
  ClassDivision,
  CreateClassDivisionInput,
} from "@/lib/types/academic.types";
import type { Pagination } from "@/lib/types/user.types";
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
  Layers,
  Plus,
  Search,
  Users,
  ClipboardCheck,
  MoreVertical,
  Edit,
  Trash2,
  RefreshCw,
  CalendarClock,
} from "lucide-react";

const PAGE_SIZE = 12;

type DivisionFormValues = {
  gradeLevel: string;
  divisionName: string;
  fullName: string;
};

const EMPTY_FORM: DivisionFormValues = {
  gradeLevel: "Grade 1",
  divisionName: "",
  fullName: "",
};

export default function ClassDivisionsPage() {
  const { refresh } = useOrgData();

  const [divisions, setDivisions] = useState<ClassDivision[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<ClassDivision | null>(null);
  const [form, setForm] = useState<DivisionFormValues>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await ClassDivisionsAPI.getAll({
        page,
        limit: PAGE_SIZE,
        search: search.trim() || undefined,
      });
      setDivisions(response.classDivisions);
      setPagination(response.pagination);
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Unable to load class divisions"));
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 250);

    return () => window.clearTimeout(timer);
  }, [load]);

  const update = <K extends keyof DivisionFormValues>(
    key: K,
    value: DivisionFormValues[K],
  ) => {
    setForm((current) => {
      const next = { ...current, [key]: value };

      if (key === "gradeLevel" || key === "divisionName") {
        const grade = key === "gradeLevel" ? value : next.gradeLevel;
        const division = key === "divisionName" ? value : next.divisionName;
        next.fullName =
          grade.trim() && division.trim()
            ? `${String(grade).trim()} - ${String(division).trim()}`
            : "";
      }

      return next;
    });
  };

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (division: ClassDivision) => {
    setEditing(division);
    setForm({
      gradeLevel: division.gradeLevel,
      divisionName: division.divisionName,
      fullName: division.fullName,
    });
    setFormOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.gradeLevel.trim() || !form.divisionName.trim()) {
      toast.error("Grade level and division name are required.");
      return;
    }

    const payload: CreateClassDivisionInput = {
      gradeLevel: form.gradeLevel.trim(),
      divisionName: form.divisionName.trim(),
      fullName: form.fullName.trim() || undefined,
    };

    setIsSubmitting(true);

    try {
      if (editing) {
        const updated = await ClassDivisionsAPI.update(editing.id, payload);
        setDivisions((current) =>
          current.map((division) =>
            division.id === updated.id ? { ...division, ...updated } : division,
          ),
        );
        toast.success(`${updated.fullName} was updated`);
      } else {
        const created = await ClassDivisionsAPI.create(payload);
        toast.success(`${created.fullName} was created`);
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
            ? "Unable to update this class division"
            : "Unable to create this class division",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (division: ClassDivision) => {
    const studentCount = division._count?.students ?? 0;
    const timetableCount = division._count?.timeTables ?? 0;

    if (studentCount > 0 || timetableCount > 0) {
      toast.error(
        `Move ${studentCount} student(s) and remove ${timetableCount} timetable entr${
          timetableCount === 1 ? "y" : "ies"
        } before deleting ${division.fullName}.`,
      );
      return;
    }

    const confirmed = window.confirm(`Delete ${division.fullName}?`);

    if (!confirmed) return;

    try {
      await ClassDivisionsAPI.delete(division.id);
      toast.success(`${division.fullName} was deleted`);
      await load();
      void refresh();
    } catch (deleteError) {
      toast.error(
        getErrorMessage(deleteError, "Unable to delete this class division"),
      );
    }
  };

  const totalStudents = divisions.reduce(
    (total, division) => total + (division._count?.students ?? 0),
    0,
  );

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Classes &amp; Academic Divisions
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Configure the grade levels and divisions students are grouped into for
            attendance and timetabling.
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
            Create Class Division
          </Button>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-muted/40 p-3 rounded-xl border border-border/60">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search class or grade level..."
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            className="pl-8 h-8 text-xs bg-background"
          />
        </div>

        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <span>{pagination?.total ?? divisions.length} Total Divisions</span>
          <span>•</span>
          <span className="font-semibold text-indigo-600">
            {totalStudents} Students on this page
          </span>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {loading && divisions.length === 0 ? (
        <div className="py-12 text-center text-xs text-muted-foreground">
          Loading class divisions...
        </div>
      ) : divisions.length === 0 ? (
        <div className="text-center py-12 border rounded-xl bg-card">
          <Layers className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <h2 className="text-lg font-semibold mb-2">No class divisions yet</h2>
          <p className="text-xs text-muted-foreground mb-4">
            Create your first class division to start enrolling students.
          </p>
          <Button onClick={openCreate} size="sm" className="text-xs">
            Create class division
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {divisions.map((division) => {
            const studentCount = division._count?.students ?? 0;
            const timetableCount = division._count?.timeTables ?? 0;

            return (
              <Card
                key={division.id}
                className="border-border/80 hover:shadow-md transition-shadow"
              >
                <CardHeader className="pb-3 border-b">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <Badge
                        variant="secondary"
                        className="text-[10px] uppercase font-bold tracking-wider mb-1.5"
                      >
                        {division.gradeLevel}
                      </Badge>
                      <CardTitle className="text-base font-bold text-foreground">
                        {division.fullName}
                      </CardTitle>
                      <CardDescription className="text-[11px] mt-1">
                        Division {division.divisionName}
                      </CardDescription>
                    </div>

                    <div className="flex items-center gap-1">
                      <div className="h-8 w-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 flex items-center justify-center shrink-0">
                        <Layers className="h-4 w-4" />
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 cursor-pointer"
                          >
                            <MoreVertical className="h-3.5 w-3.5 text-muted-foreground" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-40">
                          <DropdownMenuItem
                            onClick={() => openEdit(division)}
                            className="cursor-pointer"
                          >
                            <Edit className="h-3.5 w-3.5 mr-2" />
                            Edit Division
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => void handleDelete(division)}
                            className="text-red-600 cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-2" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="pt-4 space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
                      <span className="text-[10px] uppercase font-semibold text-muted-foreground">
                        Students
                      </span>
                      <p className="text-lg font-extrabold text-foreground">
                        {studentCount}
                      </p>
                    </div>
                    <div className="rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
                      <span className="text-[10px] uppercase font-semibold text-muted-foreground">
                        Timetable slots
                      </span>
                      <p className="text-lg font-extrabold text-foreground">
                        {timetableCount}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center gap-2">
                    <Button
                      asChild
                      size="sm"
                      className="flex-1 text-xs h-8 bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                    >
                      <Link href="/org-admin/attendance">
                        <ClipboardCheck className="h-3.5 w-3.5 mr-1" />
                        Take Attendance
                      </Link>
                    </Button>
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="text-xs h-8 cursor-pointer"
                    >
                      <Link href="/org-admin/students">
                        <Users className="h-3.5 w-3.5 mr-1" />
                        Students
                      </Link>
                    </Button>
                  </div>

                  <p className="text-[10px] text-muted-foreground flex items-center gap-1 pt-1">
                    <CalendarClock className="h-3 w-3" />
                    Created{" "}
                    {new Date(division.createdAt).toLocaleDateString(undefined, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    })}
                  </p>
                </CardContent>
              </Card>
            );
          })}
        </div>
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
              <Layers className="h-4 w-4 text-indigo-600" />
              {editing ? "Edit Class Division" : "Create Class Division"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {editing
                ? `Update the grade and division for ${editing.fullName}.`
                : "Grade levels and divisions must be unique inside your institution."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-3 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Grade Level *
                </label>
                <Input
                  required
                  maxLength={50}
                  placeholder="e.g. Grade 10"
                  value={form.gradeLevel}
                  onChange={(event) => update("gradeLevel", event.target.value)}
                  className="h-8 text-xs"
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Division / Section *
                </label>
                <Input
                  required
                  maxLength={50}
                  placeholder="e.g. A, Science"
                  value={form.divisionName}
                  onChange={(event) =>
                    update("divisionName", event.target.value)
                  }
                  className="h-8 text-xs font-semibold"
                  disabled={isSubmitting}
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                Full Display Name
              </label>
              <Input
                maxLength={100}
                placeholder="Generated automatically if left blank"
                value={form.fullName}
                onChange={(event) => update("fullName", event.target.value)}
                className="h-8 text-xs"
                disabled={isSubmitting}
              />
            </div>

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
                    : "Create Class"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
