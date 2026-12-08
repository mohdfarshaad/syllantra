import type {
  AttendanceRecord,
  AttendanceStatus,
  AttendanceSummary,
  MarkBulkAttendanceInput,
} from "../types/academic.types";
import { api, withQuery } from "./http";

export const AttendanceAPI = {
  getSession: (timetableId: string, date: string) =>
    api.get<AttendanceRecord[]>(
      withQuery("/attendance", { timetableId, date }),
    ),

  getByClassAndDate: (classDivisionId: string, date: string) =>
    api.get<AttendanceRecord[]>(
      withQuery("/attendance/class", { classDivisionId, date }),
    ),

  getSummary: (classDivisionId: string, date: string) =>
    api.get<AttendanceSummary>(
      withQuery("/attendance/summary", { classDivisionId, date }),
    ),

  getStudentAttendance: (studentId: string) =>
    api.get<AttendanceRecord[]>(`/attendance/student/${studentId}`),

  markBulk: (input: MarkBulkAttendanceInput) =>
    api.post<{ count: number; records: AttendanceRecord[] }>(
      "/attendance/bulk",
      input,
    ),

  update: (
    id: string,
    status: AttendanceStatus,
    remarks?: string,
  ) =>
    api.put<AttendanceRecord>(`/attendance/${id}`, { status, remarks }),

  delete: (id: string) =>
    api.delete<{ message: string }>(`/attendance/${id}`),
};
