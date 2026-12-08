"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/app/providers/AuthProvider";
import { useOrgData } from "@/app/providers/OrgDataProvider";
import { AttendanceAPI } from "@/lib/api/attendance";
import { StudentsAPI } from "@/lib/api/students";
import { getErrorMessage } from "@/lib/api/http";
import type {
  AttendanceRecord,
  AttendanceStatus,
} from "@/lib/types/academic.types";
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
import { toast } from "sonner";
import {
  ClipboardCheck,
  Calendar as CalendarIcon,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  FileCheck,
  Save,
  Search,
  RotateCcw,
  AlertCircle,
  RefreshCw,
  CircleSlash,
} from "lucide-react";

const STATUS_OPTIONS: { value: AttendanceStatus; label: string }[] = [
  { value: "PRESENT", label: "Present" },
  { value: "ABSENT", label: "Absent" },
  { value: "LATE", label: "Late" },
  { value: "EXCUSED", label: "Excused" },
];

interface RosterRow {
  studentId: string;
  fullName: string;
  rollNumber: string;
  admissionNumber: string;
  status: AttendanceStatus | null;
  remarks: string;
  recordId?: string;
}

function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate(),
  ).padStart(2, "0")}`;
}

function yesterdayIso(): string {
  const date = new Date();
  date.setDate(date.getDate() - 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(
    date.getDate(),
  ).padStart(2, "0")}`;
}

function statusBadgeClass(status: AttendanceStatus): string {
  switch (status) {
    case "PRESENT":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300";
    case "ABSENT":
      return "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300";
    case "LATE":
      return "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300";
    default:
      return "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300";
  }
}

export default function AttendancePage() {
  const { user } = useAuth();
  const { classDivisions, refresh } = useOrgData();
  const canManageClasses = user?.role === "ORG_ADMIN";

  const [selectedClassId, setSelectedClassId] = useState("");
  const [selectedDate, setSelectedDate] = useState(todayIso());

  const [roster, setRoster] = useState<RosterRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "UNMARKED" | AttendanceStatus>(
    "ALL",
  );

  useEffect(() => {
    if (!selectedClassId && classDivisions.length > 0) {
      setSelectedClassId(classDivisions[0].id);
    }
  }, [classDivisions, selectedClassId]);

  const load = useCallback(async () => {
    if (!selectedClassId) {
      setRoster([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [studentsResponse, records] = await Promise.all([
        StudentsAPI.getAll({
          classDivisionId: selectedClassId,
          page: 1,
          limit: 200,
        }),
        AttendanceAPI.getByClassAndDate(selectedClassId, selectedDate),
      ]);

      const recordsByStudent = new Map<string, AttendanceRecord>(
        records.map((record) => [record.studentId, record]),
      );

      setRoster(
        studentsResponse.students
          .slice()
          .sort((a, b) =>
            a.rollNumber.localeCompare(b.rollNumber, undefined, {
              numeric: true,
            }),
          )
          .map((student) => {
            const record = recordsByStudent.get(student.id);
            return {
              studentId: student.id,
              fullName: student.fullName,
              rollNumber: student.rollNumber,
              admissionNumber: student.admissionNumber,
              status: record?.status ?? null,
              remarks: record?.remarks ?? "",
              recordId: record?.id,
            };
          }),
      );
      setDirty(false);
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Unable to load attendance data"));
    } finally {
      setLoading(false);
    }
  }, [selectedClassId, selectedDate]);

  useEffect(() => {
    void load();
  }, [load]);

  const selectedClass =
    classDivisions.find((division) => division.id === selectedClassId) ?? null;

  const summary = useMemo(() => {
    const total = roster.length;
    const present = roster.filter((row) => row.status === "PRESENT").length;
    const absent = roster.filter((row) => row.status === "ABSENT").length;
    const late = roster.filter((row) => row.status === "LATE").length;
    const excused = roster.filter((row) => row.status === "EXCUSED").length;
    const unmarked = roster.filter((row) => row.status === null).length;
    const percentage =
      total > 0 ? Math.round((present / total) * 1000) / 10 : 0;

    return { total, present, absent, late, excused, unmarked, percentage };
  }, [roster]);

  const filteredRoster = useMemo(() => {
    const term = search.trim().toLowerCase();

    return roster.filter((row) => {
      const matchesSearch =
        !term ||
        row.fullName.toLowerCase().includes(term) ||
        row.rollNumber.toLowerCase().includes(term) ||
        row.admissionNumber.toLowerCase().includes(term);

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "UNMARKED" && row.status === null) ||
        row.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [roster, search, statusFilter]);

  const setRowStatus = (studentId: string, status: AttendanceStatus) => {
    setRoster((current) =>
      current.map((row) =>
        row.studentId === studentId ? { ...row, status } : row,
      ),
    );
    setDirty(true);
  };

  const setRowRemarks = (studentId: string, remarks: string) => {
    setRoster((current) =>
      current.map((row) =>
        row.studentId === studentId ? { ...row, remarks } : row,
      ),
    );
    setDirty(true);
  };

  const applyToAll = (status: AttendanceStatus) => {
    setRoster((current) => current.map((row) => ({ ...row, status })));
    setDirty(true);
    toast.info(`Marked all ${roster.length} students as ${status.toLowerCase()}`);
  };

  const clearAll = () => {
    setRoster((current) =>
      current.map((row) => ({ ...row, status: null, remarks: "" })),
    );
    setDirty(true);
  };

  const handleSave = async () => {
    if (!selectedClassId) return;

    const unmarked = roster.filter((row) => row.status === null);

    if (roster.length === 0) {
      toast.error("There are no students in this class to mark.");
      return;
    }

    if (unmarked.length > 0) {
      toast.error(
        `Mark all students before saving. ${unmarked.length} still need a status.`,
      );
      return;
    }

    setSaving(true);

    try {
      await AttendanceAPI.markBulk({
        classDivisionId: selectedClassId,
        date: selectedDate,
        records: roster.map((row) => ({
          studentId: row.studentId,
          status: row.status as AttendanceStatus,
          remarks: row.remarks.trim() || undefined,
        })),
      });

      toast.success(
        `Attendance saved for ${selectedClass?.fullName ?? "the class"} on ${selectedDate}`,
      );
      await load();
      void refresh();
    } catch (saveError) {
      toast.error(getErrorMessage(saveError, "Unable to save attendance"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Attendance Workspace
            </h1>
            <Badge
              variant="secondary"
              className="bg-emerald-500/10 text-emerald-600 font-semibold text-xs"
            >
              Live Session
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Mark daily attendance for a class division. Existing records are loaded
            and updated in place.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void load()}
            disabled={loading || saving}
            className="h-9 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Reload
          </Button>
          <Button
            onClick={() => void handleSave()}
            disabled={saving || loading || roster.length === 0}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs h-9 shadow-sm cursor-pointer"
          >
            <Save className="h-4 w-4 mr-1.5" />
            {saving ? "Saving..." : "Save Attendance"}
          </Button>
        </div>
      </div>

      <Card className="border-border/80 shadow-xs">
        <CardContent className="p-4 sm:p-5">
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex flex-col gap-1 min-w-[220px]">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Class / Division
                </label>
                <select
                  value={selectedClassId}
                  onChange={(event) => setSelectedClassId(event.target.value)}
                  className="h-9 px-3 text-xs font-semibold rounded-lg border border-input bg-background text-foreground"
                  disabled={classDivisions.length === 0 || saving}
                >
                  {classDivisions.length === 0 ? (
                    <option value="">No classes available</option>
                  ) : (
                    classDivisions.map((division) => (
                      <option key={division.id} value={division.id}>
                        {division.fullName}
                        {typeof division._count?.students === "number"
                          ? ` (${division._count.students} students)`
                          : ""}
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="flex flex-col gap-1 min-w-[160px]">
                <label className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Attendance Date
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(event) => setSelectedDate(event.target.value)}
                  className="h-9 px-3 text-xs font-semibold rounded-lg border border-input bg-background text-foreground"
                  disabled={saving}
                />
              </div>

              <div className="flex items-end gap-1.5 h-full pt-4">
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 text-xs"
                  onClick={() => setSelectedDate(todayIso())}
                  disabled={saving}
                >
                  Today
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 text-xs"
                  onClick={() => setSelectedDate(yesterdayIso())}
                  disabled={saving}
                >
                  Yesterday
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-3 self-end md:self-center">
              {dirty && (
                <span className="flex items-center gap-1.5 text-xs text-amber-600 font-semibold">
                  <AlertCircle className="h-3.5 w-3.5" />
                  Unsaved changes
                </span>
              )}
              <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                <CalendarIcon className="h-3.5 w-3.5" />
                {selectedClass?.fullName ?? "Select a class"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {classDivisions.length === 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
          {canManageClasses ? (
            <>
              Create a class division and enroll students before marking
              attendance.{" "}
              <Link
                href="/org-admin/class-divisions"
                className="underline font-medium"
              >
                Go to classes
              </Link>
              .
            </>
          ) : (
            "No class divisions are available yet. Ask an institution administrator to create classes and enroll students."
          )}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <Card className="p-3 border-border/80">
          <span className="text-[11px] font-medium text-muted-foreground">
            Roster
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold">{summary.total}</span>
            <Users className="h-4 w-4 text-muted-foreground" />
          </div>
        </Card>

        <Card className="p-3 border-emerald-500/20 bg-emerald-500/5">
          <span className="text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
            Present
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-emerald-600">
              {summary.present}
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
        </Card>

        <Card className="p-3 border-rose-500/20 bg-rose-500/5">
          <span className="text-[11px] font-semibold text-rose-700 dark:text-rose-400">
            Absent
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-rose-600">{summary.absent}</span>
            <XCircle className="h-4 w-4 text-rose-600" />
          </div>
        </Card>

        <Card className="p-3 border-amber-500/20 bg-amber-500/5">
          <span className="text-[11px] font-semibold text-amber-700 dark:text-amber-400">
            Late
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-amber-600">{summary.late}</span>
            <Clock className="h-4 w-4 text-amber-600" />
          </div>
        </Card>

        <Card className="p-3 border-blue-500/20 bg-blue-500/5">
          <span className="text-[11px] font-semibold text-blue-700 dark:text-blue-400">
            Excused
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-blue-600">{summary.excused}</span>
            <FileCheck className="h-4 w-4 text-blue-600" />
          </div>
        </Card>

        <Card className="p-3 border-indigo-500/20 bg-indigo-500/5">
          <span className="text-[11px] font-semibold text-indigo-700 dark:text-indigo-400">
            Present Rate
          </span>
          <div className="mt-1 flex items-baseline justify-between">
            <span className="text-2xl font-bold text-indigo-600">
              {summary.percentage}%
            </span>
            {summary.unmarked > 0 ? (
              <CircleSlash className="h-4 w-4 text-amber-500" />
            ) : (
              <ClipboardCheck className="h-4 w-4 text-indigo-600" />
            )}
          </div>
          {summary.unmarked > 0 && (
            <p className="text-[10px] text-amber-600 mt-1">
              {summary.unmarked} unmarked
            </p>
          )}
        </Card>
      </div>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-muted/40 p-3 rounded-xl border border-border/60">
        <div className="flex items-center gap-2.5 flex-1">
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              placeholder="Filter by student, roll no, or admission no..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-8 h-8 text-xs bg-background"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(
                event.target.value as "ALL" | "UNMARKED" | AttendanceStatus,
              )
            }
            className="h-8 px-2 text-xs rounded-md border border-input bg-background font-medium"
          >
            <option value="ALL">All statuses</option>
            <option value="UNMARKED">Unmarked only</option>
            <option value="PRESENT">Present only</option>
            <option value="ABSENT">Absent only</option>
            <option value="LATE">Late only</option>
            <option value="EXCUSED">Excused only</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] text-muted-foreground font-semibold mr-1">
            Bulk apply:
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => applyToAll("PRESENT")}
            disabled={roster.length === 0 || saving}
            className="h-8 text-xs border-emerald-500/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50"
          >
            All Present
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => applyToAll("ABSENT")}
            disabled={roster.length === 0 || saving}
            className="h-8 text-xs border-rose-500/30 text-rose-700 dark:text-rose-400 hover:bg-rose-50"
          >
            All Absent
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAll}
            disabled={roster.length === 0 || saving}
            className="h-8 text-xs text-muted-foreground"
            title="Clear all marks"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      <Card className="border-border/80 shadow-xs">
        <CardHeader className="py-3 px-4 border-b flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-bold">
              Student Roster — {selectedClass?.fullName ?? "No class"}
            </CardTitle>
            <CardDescription className="text-xs">
              Marking attendance for{" "}
              <strong className="text-foreground">{selectedDate}</strong>
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-xs">
            {filteredRoster.length} of {roster.length} students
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
                  <th className="py-3 px-4 min-w-[300px]">Status</th>
                  <th className="py-3 px-4 min-w-[200px]">Remarks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted-foreground">
                      Loading roster...
                    </td>
                  </tr>
                ) : filteredRoster.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted-foreground">
                      {roster.length === 0
                        ? "No students are enrolled in this class yet."
                        : "No students match this filter."}
                    </td>
                  </tr>
                ) : (
                  filteredRoster.map((row) => (
                    <tr
                      key={row.studentId}
                      className="hover:bg-muted/30 transition-colors"
                    >
                      <td className="py-3 px-4 font-mono font-bold text-foreground">
                        {row.rollNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="h-7 w-7 rounded-full bg-primary/10 text-primary font-bold text-xs flex items-center justify-center shrink-0">
                            {row.fullName.charAt(0)}
                          </div>
                          <span className="font-semibold text-foreground text-xs">
                            {row.fullName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground font-mono text-[11px]">
                        {row.admissionNumber}
                      </td>
                      <td className="py-3 px-4">
                        <div className="inline-flex flex-wrap rounded-lg p-1 bg-muted/60 border border-border/50 gap-1">
                          {STATUS_OPTIONS.map((option) => (
                            <button
                              key={option.value}
                              type="button"
                              onClick={() =>
                                setRowStatus(row.studentId, option.value)
                              }
                              disabled={saving}
                              className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-all disabled:opacity-60 ${
                                row.status === option.value
                                  ? option.value === "PRESENT"
                                    ? "bg-emerald-600 text-white shadow-xs"
                                    : option.value === "ABSENT"
                                      ? "bg-rose-600 text-white shadow-xs"
                                      : option.value === "LATE"
                                        ? "bg-amber-500 text-white shadow-xs"
                                        : "bg-blue-600 text-white shadow-xs"
                                  : "text-muted-foreground hover:text-foreground"
                              }`}
                            >
                              {option.label}
                            </button>
                          ))}
                        </div>
                        {row.status === null && (
                          <Badge
                            variant="outline"
                            className="ml-2 text-[10px] text-amber-600 border-amber-300"
                          >
                            Unmarked
                          </Badge>
                        )}
                        {row.recordId && row.status !== null && (
                          <Badge
                            variant="secondary"
                            className={`ml-2 text-[10px] ${statusBadgeClass(row.status)}`}
                          >
                            Saved
                          </Badge>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <Input
                          placeholder="Optional note (e.g. medical leave)"
                          value={row.remarks}
                          onChange={(event) =>
                            setRowRemarks(row.studentId, event.target.value)
                          }
                          disabled={saving}
                          className="h-8 text-xs bg-background"
                        />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-end gap-3">
        <Button
          variant="outline"
          size="sm"
          className="text-xs"
          onClick={() => void load()}
          disabled={loading || saving}
        >
          <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
          Reset to saved
        </Button>
        <Button
          onClick={() => void handleSave()}
          disabled={saving || loading || roster.length === 0}
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs"
        >
          <Save className="h-4 w-4 mr-1.5" />
          {saving ? "Saving..." : "Save Attendance"}
        </Button>
      </div>
    </div>
  );
}
