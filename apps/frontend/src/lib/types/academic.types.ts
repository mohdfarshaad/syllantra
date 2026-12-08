import type { Pagination } from "./user.types";

export type AttendanceStatus = "PRESENT" | "ABSENT" | "LATE" | "EXCUSED";

export interface ClassDivision {
  id: string;
  gradeLevel: string;
  divisionName: string;
  fullName: string;
  organizationId: string;
  createdAt: string;
  updatedAt: string;
  _count?: {
    students: number;
    timeTables: number;
  };
}

export interface ClassDivisionsResponse {
  classDivisions: ClassDivision[];
  pagination: Pagination;
}

export interface CreateClassDivisionInput {
  gradeLevel: string;
  divisionName: string;
  fullName?: string;
}

export type UpdateClassDivisionInput = Partial<CreateClassDivisionInput>;

export interface Student {
  id: string;
  fullName: string;
  rollNumber: string;
  imageUrl: string | null;
  admissionNumber: string;
  dateOfBirth: string | null;
  guardianName: string | null;
  guardianContact: string | null;
  admissionDate: string | null;
  organizationId: string;
  classDivisionId: string;
  classDivision?: Pick<
    ClassDivision,
    "id" | "gradeLevel" | "divisionName" | "fullName"
  >;
  attendanceRate: number | null;
  createdAt?: string;
  updatedAt?: string;
}

export interface StudentsResponse {
  students: Student[];
  pagination: Pagination;
}

export interface StudentQuery {
  page?: number;
  limit?: number;
  classDivisionId?: string;
  search?: string;
}

export interface CreateStudentInput {
  fullName: string;
  rollNumber: string;
  admissionNumber: string;
  classDivisionId: string;
  imageUrl?: string;
  dateOfBirth?: string;
  guardianName?: string;
  guardianContact?: string;
  admissionDate?: string;
}

export type UpdateStudentInput = Partial<CreateStudentInput>;

export interface Subject {
  id: string;
  name: string;
  code: string | null;
  organizationId: string;
  _count?: {
    timeTables: number;
  };
}

export interface SubjectsResponse {
  subjects: Subject[];
  pagination: Pagination;
}

export interface CreateSubjectInput {
  name: string;
  code?: string;
}

export type UpdateSubjectInput = Partial<CreateSubjectInput>;

export interface TimetableTeacher {
  id: string;
  fullName: string;
  email: string;
}

export interface TimetableSlot {
  id: string;
  dayOfWeek: number;
  periodNumber: number;
  startTime: string;
  endTime: string;
  subjectId: string;
  teacherId: string;
  classDivisionId: string;
  subject?: Subject;
  teacher?: TimetableTeacher;
  classDivision?: ClassDivision;
}

export interface TimetableResponse {
  timetables: TimetableSlot[];
  pagination: Pagination;
}

export interface TimetableQuery {
  page?: number;
  limit?: number;
  classDivisionId?: string;
  dayOfWeek?: number;
  teacherId?: string;
}

export interface CreateTimetableInput {
  dayOfWeek: number;
  periodNumber: number;
  startTime: string;
  endTime: string;
  subjectId: string;
  teacherId: string;
  classDivisionId: string;
}

export type UpdateTimetableInput = Partial<CreateTimetableInput>;

export interface AttendanceStudent {
  id: string;
  fullName: string;
  rollNumber: string;
  admissionNumber: string;
}

export interface AttendanceRecord {
  id: string;
  date: string;
  status: AttendanceStatus;
  remarks: string | null;
  createdAt: string;
  organizationId: string;
  studentId: string;
  timetableId: string | null;
  classDivisionId: string | null;
  student?: AttendanceStudent;
}

export interface AttendanceSummary {
  present: number;
  absent: number;
  late: number;
  excused: number;
  total: number;
  percentage: number;
}

export interface AttendanceRecordInput {
  studentId: string;
  status: AttendanceStatus;
  remarks?: string;
}

export interface MarkBulkAttendanceInput {
  classDivisionId?: string;
  timetableId?: string;
  date: string;
  records: AttendanceRecordInput[];
}
