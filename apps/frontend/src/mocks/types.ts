/**
 * Domain types for Syllantra frontend data models
 * Aligned with backend entities and frontend UI workflows.
 */

export type Role = "SUPER_ADMIN" | "ORG_ADMIN" | "TEACHER";

export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";

export type OrgType = "SCHOOL" | "COLLEGE" | "COACHING";

export interface Student {
  id: string;
  fullName: string;
  rollNumber: string;
  admissionNumber: string;
  classDivisionId: string;
  classDivisionName: string;
  gradeLevel: string;
  guardianName: string;
  guardianContact: string;
  dateOfBirth?: string;
  admissionDate: string;
  status: "ACTIVE" | "INACTIVE";
  gender?: "Male" | "Female" | "Other";
  email?: string;
  attendanceRate: number; // Percentage e.g. 94.5
}

export interface Teacher {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone?: string;
  role: Role;
  isActive: boolean;
  subjectsTaught: string[];
  assignedClasses: string[];
  joinDate: string;
  avatarUrl?: string;
  department?: string;
}

export interface ClassDivision {
  id: string;
  gradeLevel: string;
  divisionName: string;
  fullName: string; // e.g. "Grade 10 - Division A"
  academicYear: string;
  roomNumber?: string;
  capacity: number;
  studentCount: number;
  classTeacherName?: string;
  classTeacherId?: string;
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  department: string;
  weeklyHours: number;
  description?: string;
  assignedTeachersCount?: number;
}

export interface TimetableSlot {
  id: string;
  dayOfWeek: number; // 1 = Monday, 2 = Tuesday, ... 5 = Friday
  dayName: string;
  periodNumber: number; // 1 to 6
  startTime: string; // "08:30"
  endTime: string; // "09:15"
  subjectId: string;
  subjectName: string;
  teacherId: string;
  teacherName: string;
  classDivisionId: string;
  classDivisionName: string;
  roomNumber?: string;
}

export interface AttendanceRecord {
  id: string;
  date: string; // YYYY-MM-DD
  studentId: string;
  studentName: string;
  rollNumber: string;
  admissionNumber: string;
  classDivisionId: string;
  timetableId?: string;
  status: AttendanceStatus;
  remarks?: string;
  markedAt: string;
}

export interface InstitutionProfile {
  id: string;
  title: string;
  type: OrgType;
  affiliation: string;
  registrationCode: string;
  bio: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  principalName: string;
  adminName: string;
  adminEmail: string;
  adminPhone: string;
  academicYear: string;
  timezone: string;
  logoUrl?: string;
}

export interface ActivityItem {
  id: string;
  timestamp: string;
  type:
    | "ATTENDANCE"
    | "STUDENT"
    | "TEACHER"
    | "ACADEMIC"
    | "SYSTEM"
    | "TIMETABLE";
  title: string;
  description: string;
  actor: string;
}

export interface DashboardMetrics {
  totalStudents: number;
  activeStudents: number;
  totalTeachers: number;
  activeTeachers: number;
  totalClasses: number;
  totalSubjects: number;
  overallAttendanceRate: number;
  todayPresentCount: number;
  todayAbsentCount: number;
  todayLateCount: number;
}
