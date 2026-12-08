"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "@/app/providers/AuthProvider";
import { useOrgData } from "@/app/providers/OrgDataProvider";
import { StudentsAPI } from "@/lib/api/students";
import { getErrorMessage } from "@/lib/api/http";
import type {
  CreateStudentInput,
  Student,
  UpdateStudentInput,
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
  GraduationCap,
  Plus,
  Search,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  Phone,
  CalendarDays,
  RefreshCw,
} from "lucide-react";

const PAGE_SIZE = 10;

type StudentFormValues = {
  fullName: string;
  rollNumber: string;
  admissionNumber: string;
  classDivisionId: string;
  guardianName: string;
  guardianContact: string;
  dateOfBirth: string;
  admissionDate: string;
};

const EMPTY_FORM: StudentFormValues = {
  fullName: "",
  rollNumber: "",
  admissionNumber: "",
  classDivisionId: "",
  guardianName: "",
  guardianContact: "",
  dateOfBirth: "",
  admissionDate: "",
};

function toDateInputValue(value: string | null): string {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

function toIsoDate(value: string): string | undefined {
  if (!value) return undefined;
  const date = new Date(`${value}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function formatDate(value: string | null): string {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function attendanceTone(rate: number | null): string {
  if (rate === null) return "text-muted-foreground";
  if (rate >= 95) return "text-emerald-600";
  if (rate >= 85) return "text-indigo-600";
  return "text-amber-600";
}

export default function StudentsPage() {
  const { user } = useAuth();
  const { classDivisions, refresh } = useOrgData();
  const canManage = user?.role === "ORG_ADMIN";

  const [students, setStudents] = useState<Student[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [classFilter, setClassFilter] = useState("ALL");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Student | null>(null);
  const [form, setForm] = useState<StudentFormValues>(EMPTY_FORM);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [profileStudent, setProfileStudent] = useState<Student | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const response = await StudentsAPI.getAll({
        page,
        limit: PAGE_SIZE,
        search: search.trim() || undefined,
        classDivisionId:
          classFilter === "ALL" ? undefined : classFilter,
      });
      setStudents(response.students);
      setPagination(response.pagination);
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Unable to load students"));
    } finally {
      setLoading(false);
    }
  }, [page, search, classFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 250);

    return () => window.clearTimeout(timer);
  }, [load]);

  const update = <K extends keyof StudentFormValues>(
    key: K,
    value: StudentFormValues[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      classDivisionId: classDivisions[0]?.id ?? "",
      admissionDate: new Date().toISOString().slice(0, 10),
    });
    setFormOpen(true);
  };

  const openEdit = (student: Student) => {
    setEditing(student);
    setForm({
      fullName: student.fullName,
      rollNumber: student.rollNumber,
      admissionNumber: student.admissionNumber,
      classDivisionId: student.classDivisionId,
      guardianName: student.guardianName ?? "",
      guardianContact: student.guardianContact ?? "",
      dateOfBirth: toDateInputValue(student.dateOfBirth),
      admissionDate: toDateInputValue(student.admissionDate),
    });
    setFormOpen(true);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.fullName.trim() || !form.rollNumber.trim() || !form.admissionNumber.trim()) {
      toast.error("Full name, roll number, and admission number are required.");
      return;
    }

    if (!form.classDivisionId) {
      toast.error("Create a class division before enrolling students.");
      return;
    }

    const payload: CreateStudentInput = {
      fullName: form.fullName.trim(),
      rollNumber: form.rollNumber.trim(),
      admissionNumber: form.admissionNumber.trim(),
      classDivisionId: form.classDivisionId,
      guardianName: form.guardianName.trim() || undefined,
      guardianContact: form.guardianContact.trim() || undefined,
      dateOfBirth: toIsoDate(form.dateOfBirth),
      admissionDate: toIsoDate(form.admissionDate),
    };

    setIsSubmitting(true);

    try {
      if (editing) {
        const updatePayload: UpdateStudentInput = payload;
        const updated = await StudentsAPI.update(editing.id, updatePayload);
        setStudents((current) =>
          current.map((student) =>
            student.id === updated.id ? { ...student, ...updated } : student,
          ),
        );
        toast.success(`${updated.fullName}'s record was updated`);
      } else {
        const created = await StudentsAPI.create(payload);
        toast.success(`${created.fullName} was enrolled`);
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
          editing ? "Unable to update this student" : "Unable to enroll this student",
        ),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (student: Student) => {
    const confirmed = window.confirm(
      `Remove ${student.fullName}? Their attendance history will also be deleted.`,
    );

    if (!confirmed) return;

    try {
      await StudentsAPI.delete(student.id);
      toast.success(`${student.fullName} was removed`);
      await load();
      void refresh();
    } catch (deleteError) {
      toast.error(getErrorMessage(deleteError, "Unable to delete this student"));
    }
  };

  const totalStudents = pagination?.total ?? students.length;

  const activeClassLabel = useMemo(() => {
    if (classFilter === "ALL") return "All classes";
    return (
      classDivisions.find((division) => division.id === classFilter)?.fullName ??
      "Selected class"
    );
  }, [classDivisions, classFilter]);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Student Management
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            {canManage
              ? "Enroll students, keep guardian records current, and track attendance standing for your institution."
              : "Review student records, guardian details, and attendance standing for your institution."}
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
          {canManage && (
            <Button
              onClick={openCreate}
              disabled={classDivisions.length === 0}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs h-9 shadow-sm cursor-pointer"
            >
              <Plus className="h-4 w-4 mr-1.5" />
              Enroll New Student
            </Button>
          )}
        </div>
      </div>

      {canManage && classDivisions.length === 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
          No class divisions exist yet. Create a class division before enrolling
          students.
        </div>
      )}

      <Card className="border-border/80 shadow-xs">
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
              <Input
                placeholder="Search by name, roll no, or admission no..."
                value={search}
                onChange={(event) => {
                  setPage(1);
                  setSearch(event.target.value);
                }}
                className="pl-8 h-9 text-xs bg-background"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={classFilter}
                onChange={(event) => {
                  setPage(1);
                  setClassFilter(event.target.value);
                }}
                className="h-9 px-3 text-xs rounded-lg border border-input bg-background font-medium"
              >
                <option value="ALL">All Classes &amp; Divisions</option>
                {classDivisions.map((division) => (
                  <option key={division.id} value={division.id}>
                    {division.fullName}
                  </option>
                ))}
              </select>

              {(search || classFilter !== "ALL") && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setSearch("");
                    setClassFilter("ALL");
                    setPage(1);
                  }}
                  className="h-9 text-xs text-muted-foreground"
                >
                  Clear Filters
                </Button>
              )}
            </div>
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
            <CardTitle className="text-sm font-bold">Student Directory</CardTitle>
            <CardDescription className="text-xs">
              {loading && students.length === 0
                ? "Loading students..."
                : `${totalStudents} student${totalStudents === 1 ? "" : "s"} · ${activeClassLabel}`}
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-xs font-semibold">
            Page {pagination?.page ?? 1} of {Math.max(pagination?.totalPages ?? 1, 1)}
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/50 border-b text-muted-foreground uppercase text-[10px] font-semibold tracking-wider">
                <tr>
                  <th className="py-3 px-4 w-16">Roll No</th>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Admission No</th>
                  <th className="py-3 px-4">Class &amp; Division</th>
                  <th className="py-3 px-4">Guardian</th>
                  <th className="py-3 px-4 text-center">Attendance</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {students.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-muted-foreground">
                      {loading
                        ? "Loading students..."
                        : "No students match this view yet."}
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr
                      key={student.id}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-foreground">
                        {student.rollNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="h-8 w-8 rounded-full bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-bold text-xs flex items-center justify-center shrink-0">
                            {student.fullName.charAt(0)}
                          </div>
                          <div>
                            <p className="font-semibold text-foreground text-xs">
                              {student.fullName}
                            </p>
                            <p className="text-[11px] text-muted-foreground">
                              Enrolled {formatDate(student.admissionDate)}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground font-mono text-[11px]">
                        {student.admissionNumber}
                      </td>
                      <td className="py-3 px-4 font-medium text-foreground">
                        {student.classDivision?.fullName ?? "Unassigned"}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-medium text-foreground">
                          {student.guardianName ?? "—"}
                        </p>
                        <p className="text-[11px] text-muted-foreground flex items-center gap-1">
                          <Phone className="h-2.5 w-2.5" />
                          {student.guardianContact ?? "No contact"}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`font-bold text-xs ${attendanceTone(student.attendanceRate)}`}
                        >
                          {student.attendanceRate === null
                            ? "—"
                            : `${student.attendanceRate}%`}
                        </span>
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
                              onClick={() => setProfileStudent(student)}
                              className="cursor-pointer"
                            >
                              <Eye className="h-3.5 w-3.5 mr-2" />
                              View Profile
                            </DropdownMenuItem>
                            {canManage && (
                              <>
                                <DropdownMenuItem
                                  onClick={() => openEdit(student)}
                                  className="cursor-pointer"
                                >
                                  <Edit className="h-3.5 w-3.5 mr-2" />
                                  Edit Record
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => void handleDelete(student)}
                                  className="text-red-600 cursor-pointer"
                                >
                                  <Trash2 className="h-3.5 w-3.5 mr-2" />
                                  Delete
                                </DropdownMenuItem>
                              </>
                            )}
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
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-indigo-600" />
              {editing ? "Edit Student Record" : "Enroll New Student"}
            </DialogTitle>
            <DialogDescription className="text-xs">
              {editing
                ? `Update the record for ${editing.fullName}.`
                : "Create a student admission profile and assign a class division."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 pt-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1 col-span-2">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Full Name *
                </label>
                <Input
                  required
                  maxLength={150}
                  placeholder="e.g. Liam Benjamin Vance"
                  value={form.fullName}
                  onChange={(event) => update("fullName", event.target.value)}
                  className="h-8 text-xs"
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Roll Number *
                </label>
                <Input
                  required
                  maxLength={20}
                  placeholder="e.g. 1011"
                  value={form.rollNumber}
                  onChange={(event) => update("rollNumber", event.target.value)}
                  className="h-8 text-xs font-mono"
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Admission Number *
                </label>
                <Input
                  required
                  maxLength={50}
                  placeholder="e.g. ADM-2025-0155"
                  value={form.admissionNumber}
                  onChange={(event) =>
                    update("admissionNumber", event.target.value)
                  }
                  className="h-8 text-xs font-mono"
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1 col-span-2">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Class &amp; Division *
                </label>
                <select
                  required
                  value={form.classDivisionId}
                  onChange={(event) =>
                    update("classDivisionId", event.target.value)
                  }
                  className="h-8 w-full px-2.5 text-xs rounded-md border border-input bg-background font-medium"
                  disabled={isSubmitting}
                >
                  <option value="">Select a class division</option>
                  {classDivisions.map((division) => (
                    <option key={division.id} value={division.id}>
                      {division.fullName} ({division.gradeLevel})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Guardian Full Name
                </label>
                <Input
                  maxLength={150}
                  placeholder="e.g. Robert Vance"
                  value={form.guardianName}
                  onChange={(event) => update("guardianName", event.target.value)}
                  className="h-8 text-xs"
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Guardian Contact
                </label>
                <Input
                  maxLength={30}
                  placeholder="+1 (555) 234-8899"
                  value={form.guardianContact}
                  onChange={(event) =>
                    update("guardianContact", event.target.value)
                  }
                  className="h-8 text-xs"
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Date of Birth
                </label>
                <Input
                  type="date"
                  value={form.dateOfBirth}
                  onChange={(event) => update("dateOfBirth", event.target.value)}
                  className="h-8 text-xs"
                  disabled={isSubmitting}
                />
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                  Admission Date
                </label>
                <Input
                  type="date"
                  value={form.admissionDate}
                  onChange={(event) =>
                    update("admissionDate", event.target.value)
                  }
                  className="h-8 text-xs"
                  disabled={isSubmitting}
                />
              </div>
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
                    : "Save & Enroll"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={Boolean(profileStudent)}
        onOpenChange={(open) => {
          if (!open) setProfileStudent(null);
        }}
      >
        <DialogContent className="sm:max-w-md">
          {profileStudent && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold text-lg">
                    {profileStudent.fullName.charAt(0)}
                  </div>
                  <div>
                    <DialogTitle className="text-base font-bold">
                      {profileStudent.fullName}
                    </DialogTitle>
                    <DialogDescription className="text-xs">
                      {profileStudent.classDivision?.fullName ?? "Unassigned"} •
                      Roll #{profileStudent.rollNumber}
                    </DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <div className="space-y-3 pt-2 text-xs divide-y divide-border/60">
                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                      Admission No.
                    </span>
                    <p className="font-mono font-bold">
                      {profileStudent.admissionNumber}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                      Admission Date
                    </span>
                    <p className="font-medium flex items-center gap-1">
                      <CalendarDays className="h-3 w-3 text-muted-foreground" />
                      {formatDate(profileStudent.admissionDate)}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                      Date of Birth
                    </span>
                    <p className="font-medium">
                      {formatDate(profileStudent.dateOfBirth)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                      Attendance Standing
                    </span>
                    <p
                      className={`font-extrabold text-sm mt-0.5 ${attendanceTone(
                        profileStudent.attendanceRate,
                      )}`}
                    >
                      {profileStudent.attendanceRate === null
                        ? "No records yet"
                        : `${profileStudent.attendanceRate}% Average`}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                      Guardian
                    </span>
                    <p className="font-bold">
                      {profileStudent.guardianName ?? "Not recorded"}
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase font-semibold">
                      Guardian Phone
                    </span>
                    <p className="font-medium text-indigo-600">
                      {profileStudent.guardianContact ?? "Not recorded"}
                    </p>
                  </div>
                </div>
              </div>

              <DialogFooter className="pt-3">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setProfileStudent(null)}
                  className="w-full text-xs"
                >
                  Close Profile
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
