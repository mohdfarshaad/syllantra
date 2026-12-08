"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/app/providers/AuthProvider";
import { useOrgData } from "@/app/providers/OrgDataProvider";
import { AttendanceAPI } from "@/lib/api/attendance";
import { StudentsAPI } from "@/lib/api/students";
import { TimetableAPI } from "@/lib/api/timetable";
import type {
  AttendanceSummary,
  Student,
  TimetableSlot,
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
import {
  GraduationCap,
  Users,
  Layers,
  ClipboardCheck,
  Clock,
  ArrowUpRight,
  PlusCircle,
  Building2,
  CalendarDays,
} from "lucide-react";

function todayIso(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleTimeString(undefined, {
    hour: "2-digit",
    minute: "2-digit",
  });
}

interface ClassSummary {
  id: string;
  name: string;
  summary: AttendanceSummary | null;
}

export default function OrgAdminDashboard() {
  const { user } = useAuth();
  const { organization, stats, classDivisions, loading, error } = useOrgData();

  const [recentStudents, setRecentStudents] = useState<Student[]>([]);
  const [todayClasses, setTodayClasses] = useState<TimetableSlot[]>([]);
  const [classSummaries, setClassSummaries] = useState<ClassSummary[]>([]);
  const [isLoadingDetails, setIsLoadingDetails] = useState(true);

  const date = todayIso();
  const dayOfWeek = new Date().getDay();

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      setIsLoadingDetails(true);

      try {
        const [studentsResponse, timetableResponse] = await Promise.all([
          StudentsAPI.getAll({ page: 1, limit: 200 }),
          TimetableAPI.getAll({ dayOfWeek, limit: 200 }),
        ]);

        if (cancelled) return;

        const admissionTime = (student: Student): number => {
          const value = student.admissionDate ?? student.createdAt;
          const time = value ? new Date(value).getTime() : 0;
          return Number.isNaN(time) ? 0 : time;
        };

        setRecentStudents(
          [...studentsResponse.students]
            .sort((a, b) => admissionTime(b) - admissionTime(a))
            .slice(0, 5),
        );
        setTodayClasses(
          [...timetableResponse.timetables].sort(
            (a, b) => a.periodNumber - b.periodNumber,
          ),
        );

        const summaryTargets = classDivisions.slice(0, 6);
        const summaries = await Promise.all(
          summaryTargets.map(async (division) => {
            try {
              const summary = await AttendanceAPI.getSummary(division.id, date);
              return { id: division.id, name: division.fullName, summary };
            } catch {
              return { id: division.id, name: division.fullName, summary: null };
            }
          }),
        );

        if (!cancelled) {
          setClassSummaries(summaries);
        }
      } catch {
        if (!cancelled) {
          setRecentStudents([]);
          setTodayClasses([]);
          setClassSummaries([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingDetails(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [classDivisions, date, dayOfWeek]);

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString(undefined, {
        weekday: "long",
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
    [],
  );

  const attendance = stats?.todayAttendance;

  const kpis = [
    {
      label: "Total Students",
      value: stats?.totalStudents ?? 0,
      hint: `${classDivisions.length} class divisions`,
      icon: GraduationCap,
      tone: "bg-blue-500/10 text-blue-600",
    },
    {
      label: "Teachers",
      value: stats?.totalTeachers ?? 0,
      hint: `${stats?.totalSubjects ?? 0} subjects offered`,
      icon: Users,
      tone: "bg-indigo-500/10 text-indigo-600",
    },
    {
      label: "Classes",
      value: stats?.totalClasses ?? 0,
      hint: `${stats?.totalSubjects ?? 0} subjects`,
      icon: Layers,
      tone: "bg-purple-500/10 text-purple-600",
    },
    {
      label: "Attendance Today",
      value: attendance?.percentage ?? 0,
      suffix: "%",
      hint: `${attendance?.total ?? 0} records marked`,
      icon: ClipboardCheck,
      tone: "bg-emerald-500/10 text-emerald-600",
    },
  ];

  return (
    <div className="space-y-6 pb-10">
      {error && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-300">
          {error}
        </div>
      )}

      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-700 via-indigo-700 to-indigo-900 text-white p-6 sm:p-8 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-white/5 blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 text-white/90 text-xs font-medium backdrop-blur-sm">
              <Building2 className="h-3.5 w-3.5 text-blue-300" />
              <span>{organization?.title ?? "Your institution"}</span>
              {organization?.academicYear && (
                <>
                  <span className="text-white/40">•</span>
                  <span>AY {organization.academicYear}</span>
                </>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {user?.fullName || "there"}
            </h1>
            <p className="text-white/80 text-sm max-w-xl">
              {loading
                ? "Loading your institution overview..."
                : `Attendance today is ${attendance?.percentage ?? 0}% across ${
                    attendance?.total ?? 0
                  } marked records.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              asChild
              className="bg-white text-indigo-950 hover:bg-white/90 font-semibold shadow-sm cursor-pointer"
            >
              <Link href="/org-admin/attendance">
                <ClipboardCheck className="h-4 w-4 mr-2 text-indigo-600" />
                Take Attendance
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              className="bg-white/10 border-white/20 text-white hover:bg-white/20 cursor-pointer"
            >
              <Link href="/org-admin/students">
                <PlusCircle className="h-4 w-4 mr-2" />
                View Students
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="hover:shadow-md transition-shadow border-border/80">
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  {kpi.label}
                </span>
                <div className={`h-9 w-9 rounded-xl flex items-center justify-center ${kpi.tone}`}>
                  <kpi.icon className="h-5 w-5" />
                </div>
              </div>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-3xl font-extrabold text-foreground">
                  {loading ? "—" : kpi.value}
                  {kpi.suffix}
                </span>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{kpi.hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's attendance breakdown */}
        <Card className="border-border/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold">Today&apos;s Attendance</CardTitle>
            <CardDescription className="text-xs">
              Live status totals recorded for {todayFormatted}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {[
              { label: "Present", value: attendance?.present ?? 0, tone: "text-emerald-600" },
              { label: "Absent", value: attendance?.absent ?? 0, tone: "text-red-600" },
              { label: "Late", value: attendance?.late ?? 0, tone: "text-amber-600" },
              { label: "Excused", value: attendance?.excused ?? 0, tone: "text-slate-600" },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2"
              >
                <span className="text-xs text-muted-foreground">{item.label}</span>
                <span className={`text-lg font-bold ${item.tone}`}>{item.value}</span>
              </div>
            ))}

            <div className="pt-2">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-muted-foreground">Present rate</span>
                <span className="font-bold text-emerald-600">
                  {attendance?.percentage ?? 0}%
                </span>
              </div>
              <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                <div
                  className="bg-emerald-500 h-2 rounded-full transition-all"
                  style={{ width: `${Math.min(attendance?.percentage ?? 0, 100)}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Class-wise roster */}
        <Card className="lg:col-span-2 border-border/80">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold">Class-wise Attendance</CardTitle>
              <CardDescription className="text-xs">
                Present percentage for up to six classes today
              </CardDescription>
            </div>
            {user?.role === "ORG_ADMIN" && (
              <Button asChild variant="outline" size="sm" className="text-xs h-8">
                <Link href="/org-admin/class-divisions">All classes</Link>
              </Button>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoadingDetails ? (
              <p className="text-xs text-muted-foreground">Loading class summaries...</p>
            ) : classSummaries.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                No class divisions exist yet. Create a class to start marking attendance.
              </p>
            ) : (
              classSummaries.map((division) => {
                const percentage = division.summary?.percentage ?? 0;
                return (
                  <div key={division.id} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-foreground">{division.name}</span>
                      <span className="text-[11px] text-muted-foreground">
                        {division.summary?.total ?? 0} records ·{" "}
                        <span className="font-bold text-indigo-600">{percentage}%</span>
                      </span>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-2 rounded-full ${
                          percentage >= 95
                            ? "bg-emerald-500"
                            : percentage >= 85
                              ? "bg-blue-500"
                              : "bg-amber-500"
                        }`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}

            <div className="pt-2">
              <Button
                asChild
                variant="ghost"
                size="sm"
                className="w-full text-xs text-primary font-semibold"
              >
                <Link href="/org-admin/attendance">
                  Open attendance workspace <ArrowUpRight className="h-3.5 w-3.5 ml-1" />
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Today's schedule */}
        <Card className="lg:col-span-2 border-border/80">
          <CardHeader className="pb-3 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-bold">Today&apos;s Schedule</CardTitle>
              <CardDescription className="text-xs">
                Periods scheduled for {todayFormatted}
              </CardDescription>
            </div>
            <Button asChild variant="outline" size="sm" className="text-xs h-8">
              <Link href="/org-admin/timetable">Full timetable</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {isLoadingDetails ? (
              <p className="text-xs text-muted-foreground">Loading schedule...</p>
            ) : todayClasses.length === 0 ? (
              <p className="text-xs text-muted-foreground py-4">
                No periods are scheduled for today.
              </p>
            ) : (
              <div className="divide-y divide-border/60">
                {todayClasses.map((slot) => (
                  <div
                    key={slot.id}
                    className="py-3 flex items-center justify-between gap-4 hover:bg-muted/30 px-2 rounded-lg transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 flex flex-col items-center justify-center shrink-0">
                        <span className="text-[10px] font-bold text-indigo-600 uppercase">
                          P-{slot.periodNumber}
                        </span>
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-foreground leading-snug">
                          {slot.subject?.name ?? "Subject"}
                        </h4>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <span>{slot.classDivision?.fullName ?? "Class"}</span>
                          <span>•</span>
                          <span>{slot.teacher?.fullName ?? "Teacher"}</span>
                        </div>
                      </div>
                    </div>

                    <Badge
                      variant="secondary"
                      className="text-xs font-normal flex items-center gap-1"
                    >
                      <Clock className="h-3 w-3 text-muted-foreground" />
                      {formatTime(slot.startTime)} - {formatTime(slot.endTime)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Institution snapshot */}
        <Card className="border-border/80">
          <CardHeader className="pb-3">
            <CardTitle className="text-base font-bold">Institution Snapshot</CardTitle>
            <CardDescription className="text-xs">Your workspace at a glance</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs">
            <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
              <span className="text-muted-foreground">Institution</span>
              <span className="font-semibold text-right">{organization?.title ?? "—"}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
              <span className="text-muted-foreground">Type</span>
              <span className="font-semibold">{organization?.type ?? "—"}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
              <span className="text-muted-foreground">Academic year</span>
              <span className="font-semibold">{organization?.academicYear ?? "—"}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
              <span className="text-muted-foreground">Class divisions</span>
              <span className="font-semibold">{classDivisions.length}</span>
            </div>
            <div className="flex items-center justify-between rounded-lg border border-border/60 bg-muted/30 px-3 py-2">
              <span className="text-muted-foreground flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" /> Today
              </span>
              <span className="font-semibold">{todayFormatted}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent admissions */}
      <Card className="border-border/80">
        <CardHeader className="pb-3 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold">Recent Admissions</CardTitle>
            <CardDescription className="text-xs">
              Newest students in your institution
            </CardDescription>
          </div>
          <Button asChild variant="outline" size="sm" className="text-xs h-8">
            <Link href="/org-admin/students">View all students</Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/50 border-y text-muted-foreground uppercase text-[10px] font-semibold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Student</th>
                  <th className="py-3 px-4">Admission No.</th>
                  <th className="py-3 px-4">Class &amp; Division</th>
                  <th className="py-3 px-4">Guardian</th>
                  <th className="py-3 px-4 text-right">Attendance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {isLoadingDetails ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted-foreground">
                      Loading students...
                    </td>
                  </tr>
                ) : recentStudents.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-muted-foreground">
                      No students enrolled yet.
                    </td>
                  </tr>
                ) : (
                  recentStudents.map((student) => (
                    <tr key={student.id} className="hover:bg-muted/30 transition-colors">
                      <td className="py-3 px-4 font-semibold text-foreground">
                        <div className="flex items-center gap-2.5">
                          <div className="h-7 w-7 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs shrink-0">
                            {student.fullName.charAt(0)}
                          </div>
                          <span>{student.fullName}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground font-mono">
                        {student.admissionNumber}
                      </td>
                      <td className="py-3 px-4 font-medium">
                        {student.classDivision?.fullName ?? "Unassigned"}
                      </td>
                      <td className="py-3 px-4 text-muted-foreground">
                        {student.guardianContact ?? "—"}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-indigo-600">
                        {student.attendanceRate === null
                          ? "—"
                          : `${student.attendanceRate}%`}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
