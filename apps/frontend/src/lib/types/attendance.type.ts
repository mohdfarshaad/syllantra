import { Student } from "./student.type";
import { Timetable } from "./timetable.type";

enum AttendanceStatus {
  PRESENT,
  ABSENT,
}

export interface Attendance {
  id: string;
  date: string;
  status: AttendanceStatus;
  remarks?: string;
  createdAt: string;
  student: Student;
  timeTable: Timetable;
}
