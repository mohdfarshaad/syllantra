import { initialStudents } from "./students";
import { initialStaff } from "./staff";
import { initialClassDivisions } from "./classes";
import { initialSubjects } from "./subjects";
import { initialAttendanceRecords, computeAttendanceSummary } from "./attendance";
import { DashboardMetrics } from "./types";

export function getDashboardMetrics(): DashboardMetrics {
  const activeStudents = initialStudents.filter((s) => s.status === "ACTIVE").length;
  const activeTeachers = initialStaff.filter((s) => s.isActive && s.role === "TEACHER").length;

  const todayStr = new Date().toISOString().split("T")[0];
  const todayRecords = initialAttendanceRecords.filter((r) => r.date === todayStr);
  const summary = computeAttendanceSummary(todayRecords, todayRecords.length);

  return {
    totalStudents: initialStudents.length,
    activeStudents,
    totalTeachers: initialStaff.length,
    activeTeachers,
    totalClasses: initialClassDivisions.length,
    totalSubjects: initialSubjects.length,
    overallAttendanceRate: 94.8,
    todayPresentCount: summary.present,
    todayAbsentCount: summary.absent,
    todayLateCount: summary.late,
  };
}

export interface DayAttendanceTrend {
  day: string;
  date: string;
  presentRate: number; // e.g. 96
  absentRate: number; // e.g. 4
  lateCount: number;
}

export const weeklyAttendanceTrend: DayAttendanceTrend[] = [
  { day: "Mon", date: "Nov 10", presentRate: 96.2, absentRate: 3.8, lateCount: 4 },
  { day: "Tue", date: "Nov 11", presentRate: 94.5, absentRate: 5.5, lateCount: 6 },
  { day: "Wed", date: "Nov 12", presentRate: 95.8, absentRate: 4.2, lateCount: 3 },
  { day: "Thu", date: "Nov 13", presentRate: 93.1, absentRate: 6.9, lateCount: 8 },
  { day: "Fri", date: "Nov 14", presentRate: 95.0, absentRate: 5.0, lateCount: 5 },
];

export interface ClassAttendanceComparison {
  className: string;
  percentage: number;
  totalStudents: number;
}

export const classAttendanceComparison: ClassAttendanceComparison[] = [
  { className: "Grade 10-A", percentage: 96.5, totalStudents: 32 },
  { className: "Grade 10-B", percentage: 93.8, totalStudents: 30 },
  { className: "Grade 9-A", percentage: 95.8, totalStudents: 28 },
  { className: "Grade 9-B", percentage: 92.4, totalStudents: 27 },
  { className: "Grade 11-Sci", percentage: 97.2, totalStudents: 26 },
  { className: "Grade 12-Sci", percentage: 94.0, totalStudents: 24 },
];
