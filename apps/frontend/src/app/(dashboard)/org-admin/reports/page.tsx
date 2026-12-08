"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useOrgData } from "@/app/providers/OrgDataProvider";
import { AttendanceAPI } from "@/lib/api/attendance";
import { StudentsAPI } from "@/lib/api/students";
import { getErrorMessage } from "@/lib/api/http";
import type {
  AttendanceSummary,
  ClassDivision,
  Student,
} from "@/lib/types/academic.types";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  BarChart3,
  FileSpreadsheet,
  Printer,
  AlertTriangle,
  CalendarDays,
  RefreshCw,
  ClipboardCheck,
} from "lucide-react";

const RISK_THRESHOLD = 90;

interface ClassReportRow {
  division: ClassDivision;
  summary: AttendanceSummary | null;
  studentCount: number;
  error: string | null;
}

function todayIso(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(
    now.getDate(),
  ).padStart(2, "0")}`;
}

async function fetchAllStudents(): Promise<Student[]> {
  const pageSize = 200;
  const firstPage = await StudentsAPI.getAll({ page: 1, limit: pageSize });
  const all = [...firstPage.students];

  for (let page = 2; page <= firstPage.pagination.totalPages; page += 1) {
    const nextPage = await StudentsAPI.getAll({ page, limit: pageSize });
    all.push(...nextPage.students);
  }

  return all;
}

function downloadCsv(filename: string, rows: (string | number)[][]) {
  const escape = (value: string | number) =>
    `"${String(value).replace(/"/g, '""')}"`;
  const csv = rows.map((row) => row.map(escape).join(",")).join("\r\n");
  const blob = new Blob([`\uFEFF${csv}`], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function standingBadge(percentage: number) {
  if (percentage >= 95) {
    return {
      label: "Exemplary",
      className: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    };
  }
  if (percentage >= 90) {
    return {
      label: "Compliant",
      className: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300",
    };
  }
  if (percentage >= 75) {
    return {
      label: "Watchlist",
      className: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    };
  }
  return {
    label: "Critical",
    className: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
  };
}

export default function ReportsPage() {
  const { classDivisions, organization, loading: orgLoading } = useOrgData();

  const [date, setDate] = useState(todayIso());
  const [rows, setRows] = useState<ClassReportRow[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (classDivisions.length === 0) {
      setRows([]);
      setStudents([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const [summaryResults, studentResponse] = await Promise.all([
        Promise.allSettled(
          classDivisions.map((division) =>
            AttendanceAPI.getSummary(division.id, date),
          ),
        ),
        fetchAllStudents(),
      ]);

      setRows(
        classDivisions.map((division, index) => {
          const result = summaryResults[index];
          return {
            division,
            summary: result.status === "fulfilled" ? result.value : null,
            studentCount: division._count?.students ?? 0,
            error:
              result.status === "rejected"
                ? getErrorMessage(result.reason, "Unable to load summary")
                : null,
          };
        }),
      );
      setStudents(studentResponse);
    } catch (loadError) {
      setError(getErrorMessage(loadError, "Unable to load attendance reports"));
      setRows([]);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [classDivisions, date]);

  useEffect(() => {
    void load();
  }, [load]);

  const totals = useMemo(() => {
    return rows.reduce(
      (accumulator, row) => {
        if (!row.summary) return accumulator;

        return {
          present: accumulator.present + row.summary.present,
          absent: accumulator.absent + row.summary.absent,
          late: accumulator.late + row.summary.late,
          excused: accumulator.excused + row.summary.excused,
          marked: accumulator.marked + row.summary.total,
          students: accumulator.students + row.studentCount,
        };
      },
      { present: 0, absent: 0, late: 0, excused: 0, marked: 0, students: 0 },
    );
  }, [rows]);

  const overallPercentage =
    totals.marked > 0
      ? Math.round((totals.present / totals.marked) * 1000) / 10
      : 0;

  const atRiskStudents = useMemo(
    () =>
      students
        .filter(
          (student) =>
            student.attendanceRate !== null &&
            student.attendanceRate < RISK_THRESHOLD,
        )
        .sort((a, b) => (a.attendanceRate ?? 0) - (b.attendanceRate ?? 0)),
    [students],
  );

  const atRiskPreview = useMemo(
    () => atRiskStudents.slice(0, 20),
    [atRiskStudents],
  );

  const leader = useMemo(() => {
    return rows
      .filter((row) => row.summary && row.summary.total > 0)
      .sort(
        (a, b) => (b.summary?.percentage ?? 0) - (a.summary?.percentage ?? 0),
      )[0];
  }, [rows]);

  const handleExportCsv = () => {
    const header = [
      "Class Division",
      "Students",
      "Marked Records",
      "Present",
      "Absent",
      "Late",
      "Excused",
      "Present Rate (%)",
    ];

    const body = rows.map((row) => [
      row.division.fullName,
      row.studentCount,
      row.summary?.total ?? 0,
      row.summary?.present ?? 0,
      row.summary?.absent ?? 0,
      row.summary?.late ?? 0,
      row.summary?.excused ?? 0,
      row.summary?.percentage ?? 0,
    ]);

    downloadCsv(`syllantra-attendance-${date}.csv`, [header, ...body]);
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Attendance Reports
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Class-wise attendance summaries and per-student standing for{" "}
            {organization?.title ?? "your institution"}. Data is read live from the
            attendance register.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Input
            type="date"
            value={date}
            onChange={(event) => setDate(event.target.value)}
            className="h-9 w-[160px] text-xs"
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setDate(todayIso())}
            className="h-9 text-xs"
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => void load()}
            disabled={loading}
            className="h-9 text-xs"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportCsv}
            disabled={rows.length === 0}
            className="h-9 text-xs"
          >
            <FileSpreadsheet className="h-4 w-4 mr-1.5 text-emerald-600" />
            Export CSV
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="h-9 text-xs"
          >
            <Printer className="h-4 w-4 mr-1.5" />
            Print
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-border/80">
          <CardContent className="p-5">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Present rate on {date}
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-foreground">
                {loading ? "—" : `${overallPercentage}%`}
              </span>
              <ClipboardCheck className="h-5 w-5 text-indigo-600" />
            </div>
            <p className="text-[11px] text-muted-foreground mt-2">
              {totals.marked} marked record{totals.marked === 1 ? "" : "s"} across{" "}
              {rows.length} class division{rows.length === 1 ? "" : "s"}
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-5">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Students below {RISK_THRESHOLD}%
            </span>
            <div className="mt-2 flex items-baseline justify-between">
              <span className="text-3xl font-extrabold text-rose-600">
                {loading ? "—" : atRiskStudents.length}
              </span>
              <AlertTriangle className="h-5 w-5 text-rose-500" />
            </div>
            <p className="text-[11px] text-muted-foreground mt-2">
              Ranked by overall attendance across all recorded days
            </p>
          </CardContent>
        </Card>

        <Card className="border-border/80">
          <CardContent className="p-5">
            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Highest class on {date}
            </span>
            <div className="mt-2 flex items-baseline justify-between gap-2">
              <span className="text-xl font-extrabold text-indigo-600 truncate">
                {loading ? "—" : leader?.division.fullName ?? "No records"}
              </span>
              {leader?.summary && (
                <Badge className="bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 text-xs shrink-0">
                  {leader.summary.percentage}%
                </Badge>
              )}
            </div>
            <p className="text-[11px] text-muted-foreground mt-2">
              Based on sessions with marked attendance
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border/80 shadow-xs">
        <CardHeader className="py-3 px-4 border-b flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-bold">
              Class-Wise Attendance — {date}
            </CardTitle>
            <CardDescription className="text-xs">
              Summary computed from saved attendance records only.
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-xs flex items-center gap-1.5">
            <CalendarDays className="h-3 w-3" />
            {date}
          </Badge>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/50 border-b text-muted-foreground uppercase text-[10px] font-semibold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Class Division</th>
                  <th className="py-3 px-4">Students</th>
                  <th className="py-3 px-4">Marked</th>
                  <th className="py-3 px-4">Present</th>
                  <th className="py-3 px-4">Absent</th>
                  <th className="py-3 px-4">Late</th>
                  <th className="py-3 px-4">Excused</th>
                  <th className="py-3 px-4">Present Rate</th>
                  <th className="py-3 px-4">Standing</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {orgLoading || loading ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-muted-foreground">
                      Loading attendance summaries...
                    </td>
                  </tr>
                ) : rows.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-8 text-center text-muted-foreground">
                      No class divisions exist yet.{" "}
                      <Link
                        href="/org-admin/class-divisions"
                        className="text-primary underline"
                      >
                        Create a class
                      </Link>
                      .
                    </td>
                  </tr>
                ) : (
                  rows.map((row) => {
                    const percentage = row.summary?.percentage ?? 0;
                    const standing = standingBadge(percentage);

                    return (
                      <tr key={row.division.id} className="hover:bg-muted/30">
                        <td className="py-3 px-4 font-bold text-foreground">
                          {row.division.fullName}
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">
                          {row.studentCount}
                        </td>
                        <td className="py-3 px-4 font-semibold">
                          {row.summary?.total ?? 0}
                        </td>
                        <td className="py-3 px-4 text-emerald-600 font-semibold">
                          {row.summary?.present ?? 0}
                        </td>
                        <td className="py-3 px-4 text-rose-600 font-semibold">
                          {row.summary?.absent ?? 0}
                        </td>
                        <td className="py-3 px-4 text-amber-600 font-semibold">
                          {row.summary?.late ?? 0}
                        </td>
                        <td className="py-3 px-4 text-blue-600 font-semibold">
                          {row.summary?.excused ?? 0}
                        </td>
                        <td className="py-3 px-4 font-mono font-bold text-indigo-600">
                          {row.summary ? `${percentage}%` : "—"}
                        </td>
                        <td className="py-3 px-4">
                          {row.error ? (
                            <span className="text-[11px] text-red-600">
                              {row.error}
                            </span>
                          ) : row.summary && row.summary.total > 0 ? (
                            <Badge variant="secondary" className={standing.className}>
                              {standing.label}
                            </Badge>
                          ) : (
                            <span className="text-[11px] text-muted-foreground">
                              Not marked
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Card className="border-rose-200 dark:border-rose-900/50 shadow-xs">
        <CardHeader className="py-3 px-4 border-b bg-rose-50/50 dark:bg-rose-950/20">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-rose-600" />
            <CardTitle className="text-sm font-bold text-rose-950 dark:text-rose-200">
              Students Below {RISK_THRESHOLD}% Attendance
            </CardTitle>
          </div>
          <CardDescription className="text-xs text-rose-700/80 dark:text-rose-300/70">
            Overall attendance rate per student across every recorded day. Students with
            no attendance records are excluded.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/50 border-b text-muted-foreground uppercase text-[10px] font-semibold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Class</th>
                  <th className="py-3 px-4">Roll No</th>
                  <th className="py-3 px-4">Attendance Rate</th>
                  <th className="py-3 px-4">Guardian Contact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {loading ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted-foreground">
                      Loading student attendance...
                    </td>
                  </tr>
                ) : atRiskStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted-foreground">
                      No students currently fall below the {RISK_THRESHOLD}% threshold.
                    </td>
                  </tr>
                ) : (
                  atRiskPreview.map((student) => (
                    <tr key={student.id} className="hover:bg-muted/30">
                      <td className="py-3 px-4 font-semibold text-foreground">
                        {student.fullName}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {student.classDivision?.fullName ?? "Unassigned"}
                      </td>
                      <td className="py-3 px-4 font-mono text-muted-foreground">
                        {student.rollNumber}
                      </td>
                      <td className="py-3 px-4 font-bold text-rose-600">
                        {student.attendanceRate}%
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {student.guardianName ?? "—"}
                        {student.guardianContact ? ` (${student.guardianContact})` : ""}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {atRiskStudents.length > atRiskPreview.length && (
            <p className="border-t px-4 py-2 text-[11px] text-muted-foreground">
              Showing the 20 lowest rates of {atRiskStudents.length} students
              below {RISK_THRESHOLD}%.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
        <BarChart3 className="h-3.5 w-3.5" />
        Reports are generated from the live attendance register. Export produces a CSV
        for the selected date.
      </div>
    </div>
  );
}
