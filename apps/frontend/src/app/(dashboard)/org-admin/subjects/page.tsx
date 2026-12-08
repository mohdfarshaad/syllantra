"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useOrgData } from "@/app/providers/OrgDataProvider";
import { SubjectsAPI } from "@/lib/api/subjects";
import { getErrorMessage } from "@/lib/api/http";
import type {
  CreateSubjectInput,
  Subject,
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
  BookOpen,
  Plus,
  Search,
  Clock,
  MoreVertical,
  Edit,
  Trash2,
  RefreshCw,
} from "lucide-react";

const PAGE_SIZE = 12;

type SubjectFormValues = {
  name: string;
  code: string;
};

const EMPTY_FORM: SubjectFormValues = { name: "", code: "" };

export default function SubjectsPage() {
  const { refresh } = useOrgData();

  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Subject | null>(null);
  const [form, setForm] = useState<SubjectFormValues>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await SubjectsAPI.getAll({
        page,
        limit: PAGE_SIZE,
        search: search.trim() || undefined,
      });
      setSubjects(response.subjects);
      setPagination(response.pagination);
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Unable to load subjects"));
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

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setFormOpen(true);
  };

  const openEdit = (subject: Subject) => {
    setEditing(subject);
    setForm({ name: subject.name, code: subject.code ?? "" });
    setFormOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.name.trim()) {
      toast.error("Subject name is required.");
      return;
    }

    const payload: CreateSubjectInput = {
      name: form.name.trim(),
      code: form.code.trim() || undefined,
    };

    setIsSubmitting(true);

    try {
      if (editing) {
        const updated = await SubjectsAPI.update(editing.id, payload);
        setSubjects((current) =>
          current.map((subject) =>
            subject.id === updated.id ? { ...subject, ...updated } : subject,
          ),
        );
        toast.success(`${updated.name} was updated`);
      } else {
        const created = await SubjectsAPI.create(payload);
        toast.success(`${created.name} was added to the catalog`);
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
          editing ? "Unable to update this subject" : "Unable to create this subject",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (subject: Subject) => {
    const slotCount = subject._count?.timeTables ?? 0;

    if (slotCount > 0) {
      toast.error(
        `Remove the ${slotCount} timetable entr${
          slotCount === 1 ? "y" : "ies"
        } using ${subject.name} before deleting it.`,
      );
      return;
    }

    const confirmed = window.confirm(`Delete the subject "${subject.name}"?`);

    if (!confirmed) return;

    try {
      await SubjectsAPI.delete(subject.id);
      toast.success(`${subject.name} was deleted`);
      await load();
      void refresh();
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, "Unable to delete this subject"));
    }
  };

  const totalSlots = subjects.reduce(
    (total, subject) => total + (subject._count?.timeTables ?? 0),
    0,
  );

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Subjects &amp; Courses
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Maintain the subjects your institution offers. Timetable periods are
            scheduled against these entries.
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
            Add Subject
          </Button>
        </div>
      </div>

      <Card className="border-border/80 shadow-xs">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search subject name or code..."
                value={search}
                onChange={(event) => {
                  setPage(1);
                  setSearch(event.target.value);
                }}
                className="pl-8 h-9 text-xs bg-background"
              />
            </div>

            <div className="flex items-center gap-3 text-xs text-muted-foreground">
              <span>{pagination?.total ?? subjects.length} Subjects</span>
              <span>•</span>
              <span className="font-semibold text-indigo-600">
                {totalSlots} Timetable slots on this page
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {loading && subjects.length === 0 ? (
        <div className="py-12 text-center text-xs text-muted-foreground">
          Loading subjects...
        </div>
      ) : subjects.length === 0 ? (
        <div className="text-center py-12 border rounded-xl bg-card">
          <BookOpen className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <h2 className="text-lg font-semibold mb-2">No subjects yet</h2>
          <p className="text-xs text-muted-foreground mb-4">
            Add the subjects taught at your institution to build the timetable.
          </p>
          <Button onClick={openCreate} size="sm" className="text-xs">
            Add subject
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((subject) => (
            <Card
              key={subject.id}
              className="border-border/80 hover:shadow-md transition-shadow"
            >
              <CardHeader className="pb-3 border-b">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    {subject.code && (
                      <Badge
                        variant="outline"
                        className="text-[10px] font-mono font-bold tracking-wider mb-1.5 text-indigo-600"
                      >
                        {subject.code}
                      </Badge>
                    )}
                    <CardTitle className="text-base font-bold text-foreground">
                      {subject.name}
                    </CardTitle>
                  </div>

                  <div className="flex items-center gap-1">
                    <div className="h-8 w-8 rounded-lg bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 flex items-center justify-center shrink-0">
                      <BookOpen className="h-4 w-4" />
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
                          onClick={() => openEdit(subject)}
                          className="cursor-pointer"
                        >
                          <Edit className="h-3.5 w-3.5 mr-2" />
                          Edit Subject
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => void handleDelete(subject)}
                          className="text-red-600 cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <CardDescription className="text-xs text-muted-foreground mt-1">
                  {subject._count?.timeTables
                    ? `Scheduled in ${subject._count.timeTables} timetable slot${
                        subject._count.timeTables === 1 ? "" : "s"
                      }.`
                    : "Not scheduled in the timetable yet."}
                </CardDescription>
              </CardHeader>

              <CardContent className="pt-4 space-y-3">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-amber-500" /> Timetable slots
                  </span>
                  <span className="font-bold text-foreground">
                    {subject._count?.timeTables ?? 0}
                  </span>
                </div>

                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="w-full text-xs h-8 cursor-pointer"
                >
                  <Link href="/org-admin/timetable">Open timetable</Link>
                </Button>
              </CardContent>
            </Card>
          ))}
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
              <BookOpen className="h-4 w-4 text-indigo-600" />
              {editing ? "Edit Subject" : "Add Subject"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {editing
                ? `Update the catalog entry for ${editing.name}.`
                : "Subject names must be unique inside your institution."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-3 pt-2">
            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                Subject Name *
              </label>
              <Input
                required
                maxLength={100}
                placeholder="e.g. Advanced Calculus"
                value={form.name}
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
                className="h-8 text-xs"
                disabled={isSubmitting}
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                Subject Code
              </label>
              <Input
                maxLength={20}
                placeholder="e.g. MATH-301"
                value={form.code}
                onChange={(event) =>
                  setForm((current) => ({ ...current, code: event.target.value }))
                }
                className="h-8 text-xs font-mono uppercase"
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
                    : "Save Subject"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
