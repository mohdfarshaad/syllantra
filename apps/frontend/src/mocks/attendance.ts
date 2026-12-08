import { AttendanceRecord, AttendanceStatus } from "./types";
import { initialStudents } from "./students";

const TODAY = new Date().toISOString().split("T")[0];
const YESTERDAY = new Date(Date.now() - 86400000).toISOString().split("T")[0];
const TWO_DAYS_AGO = new Date(Date.now() - 86400000 * 2).toISOString().split("T")[0];

// Generate realistic default attendance for Grade 10-A today
const class10AStudents = initialStudents.filter((s) => s.classDivisionId === "cls-10a");

export const initialAttendanceRecords: AttendanceRecord[] = [
  // Today's attendance for Class 10A
  {
    id: "att-today-001",
    date: TODAY,
    studentId: "std-001",
    studentName: "Aarav Sharma",
    rollNumber: "1001",
    admissionNumber: "ADM-2023-0142",
    classDivisionId: "cls-10a",
    status: "PRESENT",
    remarks: "On time",
    markedAt: `${TODAY}T08:35:00Z`,
  },
  {
    id: "att-today-002",
    date: TODAY,
    studentId: "std-002",
    studentName: "Sophia Patel",
    rollNumber: "1002",
    admissionNumber: "ADM-2023-0143",
    classDivisionId: "cls-10a",
    status: "PRESENT",
    remarks: "On time",
    markedAt: `${TODAY}T08:35:00Z`,
  },
  {
    id: "att-today-003",
    date: TODAY,
    studentId: "std-003",
    studentName: "Lucas Hernandez",
    rollNumber: "1003",
    admissionNumber: "ADM-2023-0144",
    classDivisionId: "cls-10a",
    status: "LATE",
    remarks: "Late 15 mins (School bus delayed)",
    markedAt: `${TODAY}T08:45:00Z`,
  },
  {
    id: "att-today-004",
    date: TODAY,
    studentId: "std-004",
    studentName: "Emma Watson-Lee",
    rollNumber: "1004",
    admissionNumber: "ADM-2023-0145",
    classDivisionId: "cls-10a",
    status: "PRESENT",
    remarks: "",
    markedAt: `${TODAY}T08:35:00Z`,
  },
  {
    id: "att-today-005",
    date: TODAY,
    studentId: "std-005",
    studentName: "Devansh Nair",
    rollNumber: "1005",
    admissionNumber: "ADM-2023-0146",
    classDivisionId: "cls-10a",
    status: "ABSENT",
    remarks: "Unexcused absence",
    markedAt: `${TODAY}T08:35:00Z`,
  },
  {
    id: "att-today-006",
    date: TODAY,
    studentId: "std-006",
    studentName: "Isabella Martinez",
    rollNumber: "1006",
    admissionNumber: "ADM-2023-0147",
    classDivisionId: "cls-10a",
    status: "PRESENT",
    remarks: "",
    markedAt: `${TODAY}T08:35:00Z`,
  },
  {
    id: "att-today-007",
    date: TODAY,
    studentId: "std-007",
    studentName: "Oliver Chen",
    rollNumber: "1007",
    admissionNumber: "ADM-2023-0148",
    classDivisionId: "cls-10a",
    status: "PRESENT",
    remarks: "",
    markedAt: `${TODAY}T08:35:00Z`,
  },
  {
    id: "att-today-008",
    date: TODAY,
    studentId: "std-008",
    studentName: "Zara Al-Mansoor",
    rollNumber: "1008",
    admissionNumber: "ADM-2023-0149",
    classDivisionId: "cls-10a",
    status: "EXCUSED",
    remarks: "Medical leave - doctor note provided",
    markedAt: `${TODAY}T08:35:00Z`,
  },
  {
    id: "att-today-009",
    date: TODAY,
    studentId: "std-009",
    studentName: "Ethan Wright",
    rollNumber: "1009",
    admissionNumber: "ADM-2023-0150",
    classDivisionId: "cls-10a",
    status: "ABSENT",
    remarks: "Family emergency",
    markedAt: `${TODAY}T08:35:00Z`,
  },
  {
    id: "att-today-010",
    date: TODAY,
    studentId: "std-010",
    studentName: "Mia Kowalski",
    rollNumber: "1010",
    admissionNumber: "ADM-2023-0151",
    classDivisionId: "cls-10a",
    status: "PRESENT",
    remarks: "",
    markedAt: `${TODAY}T08:35:00Z`,
  },

  // Yesterday's attendance for Class 10A
  ...class10AStudents.map((student, idx) => ({
    id: `att-yest-${student.id}`,
    date: YESTERDAY,
    studentId: student.id,
    studentName: student.fullName,
    rollNumber: student.rollNumber,
    admissionNumber: student.admissionNumber,
    classDivisionId: "cls-10a",
    status: (idx === 4 ? "ABSENT" : idx === 2 ? "LATE" : "PRESENT") as AttendanceStatus,
    remarks: idx === 4 ? "Sick leave" : "",
    markedAt: `${YESTERDAY}T08:30:00Z`,
  })),

  // Two days ago for Class 10A
  ...class10AStudents.map((student, idx) => ({
    id: `att-2day-${student.id}`,
    date: TWO_DAYS_AGO,
    studentId: student.id,
    studentName: student.fullName,
    rollNumber: student.rollNumber,
    admissionNumber: student.admissionNumber,
    classDivisionId: "cls-10a",
    status: (idx === 8 ? "ABSENT" : "PRESENT") as AttendanceStatus,
    remarks: "",
    markedAt: `${TWO_DAYS_AGO}T08:30:00Z`,
  })),
];

export interface ClassAttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  excused: number;
  percentage: number;
}

export function computeAttendanceSummary(
  records: AttendanceRecord[],
  totalStudentsInClass: number
): ClassAttendanceSummary {
  const present = records.filter((r) => r.status === "PRESENT").length;
  const absent = records.filter((r) => r.status === "ABSENT").length;
  const late = records.filter((r) => r.status === "LATE").length;
  const excused = records.filter((r) => r.status === "EXCUSED").length;
  const total = totalStudentsInClass || records.length;

  const effectivePresent = present + late;
  const percentage = total > 0 ? Math.round((effectivePresent / total) * 100 * 10) / 10 : 0;

  return {
    total,
    present,
    absent,
    late,
    excused,
    percentage,
  };
}
