"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import {
  Student,
  Teacher,
  ClassDivision,
  Subject,
  TimetableSlot,
  AttendanceRecord,
  InstitutionProfile,
  ActivityItem,
  AttendanceStatus,
  DashboardMetrics,
} from "./types";
import { initialInstitution } from "./institution";
import { initialClassDivisions } from "./classes";
import { initialSubjects } from "./subjects";
import { initialStaff } from "./staff";
import { initialStudents } from "./students";
import { initialTimetable } from "./timetable";
import { initialAttendanceRecords, computeAttendanceSummary } from "./attendance";
import { initialActivities } from "./activities";
import { weeklyAttendanceTrend, classAttendanceComparison } from "./dashboard";

interface MockStoreContextType {
  // State
  institution: InstitutionProfile;
  students: Student[];
  staff: Teacher[];
  classDivisions: ClassDivision[];
  subjects: Subject[];
  timetable: TimetableSlot[];
  attendanceRecords: AttendanceRecord[];
  activities: ActivityItem[];
  weeklyTrend: typeof weeklyAttendanceTrend;
  classComparison: typeof classAttendanceComparison;

  // Actions
  updateInstitution: (profile: Partial<InstitutionProfile>) => void;

  // Student actions
  addStudent: (student: Omit<Student, "id" | "attendanceRate">) => Student;
  updateStudent: (id: string, updates: Partial<Student>) => void;
  deleteStudent: (id: string) => void;

  // Staff actions
  addTeacher: (teacher: Omit<Teacher, "id" | "joinDate">) => Teacher;
  updateTeacher: (id: string, updates: Partial<Teacher>) => void;
  deleteTeacher: (id: string) => void;

  // Class actions
  addClassDivision: (division: Omit<ClassDivision, "id" | "studentCount">) => ClassDivision;
  updateClassDivision: (id: string, updates: Partial<ClassDivision>) => void;

  // Subject actions
  addSubject: (subject: Omit<Subject, "id">) => Subject;

  // Timetable actions
  addTimetableSlot: (slot: Omit<TimetableSlot, "id">) => TimetableSlot;

  // Attendance actions
  markAttendance: (
    studentId: string,
    status: AttendanceStatus,
    date: string,
    classDivisionId: string,
    remarks?: string
  ) => void;
  bulkMarkAttendance: (
    classDivisionId: string,
    date: string,
    status: AttendanceStatus
  ) => void;
  saveClassAttendance: (records: AttendanceRecord[]) => void;
  getAttendanceForClassAndDate: (classDivisionId: string, date: string) => AttendanceRecord[];

  // Metrics
  metrics: DashboardMetrics;

  // Reset
  resetStore: () => void;
}

const MockStoreContext = createContext<MockStoreContextType | undefined>(undefined);

const STORAGE_KEY = "syllantra_prototype_store_v1";

export function MockStoreProvider({ children }: { children: React.ReactNode }) {
  const [institution, setInstitution] = useState<InstitutionProfile>(initialInstitution);
  const [students, setStudents] = useState<Student[]>(initialStudents);
  const [staff, setStaff] = useState<Teacher[]>(initialStaff);
  const [classDivisions, setClassDivisions] = useState<ClassDivision[]>(initialClassDivisions);
  const [subjects, setSubjects] = useState<Subject[]>(initialSubjects);
  const [timetable, setTimetable] = useState<TimetableSlot[]>(initialTimetable);
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>(initialAttendanceRecords);
  const [activities, setActivities] = useState<ActivityItem[]>(initialActivities);

  // Load from session or local storage if available on client
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.students) setStudents(parsed.students);
        if (parsed.staff) setStaff(parsed.staff);
        if (parsed.classDivisions) setClassDivisions(parsed.classDivisions);
        if (parsed.subjects) setSubjects(parsed.subjects);
        if (parsed.attendanceRecords) setAttendanceRecords(parsed.attendanceRecords);
        if (parsed.institution) setInstitution(parsed.institution);
      }
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, []);

  // Save changes to localStorage for persistence across reloads/navigations
  const persistState = (newPartial: Record<string, unknown>) => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const current = saved ? JSON.parse(saved) : {};
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...current, ...newPartial }));
    } catch {
      // ignore
    }
  };

  const updateInstitution = (profile: Partial<InstitutionProfile>) => {
    setInstitution((prev) => {
      const updated = { ...prev, ...profile };
      persistState({ institution: updated });
      return updated;
    });
  };

  const addStudent = (studentData: Omit<Student, "id" | "attendanceRate">): Student => {
    const newStudent: Student = {
      ...studentData,
      id: `std-${Date.now().toString().slice(-4)}`,
      attendanceRate: 100,
    };
    setStudents((prev) => {
      const updated = [newStudent, ...prev];
      persistState({ students: updated });
      return updated;
    });

    // Update class student count
    setClassDivisions((prev) =>
      prev.map((cls) =>
        cls.id === studentData.classDivisionId
          ? { ...cls, studentCount: cls.studentCount + 1 }
          : cls
      )
    );

    // Add activity
    addActivity("STUDENT", "Student Enrolled", `${newStudent.fullName} enrolled into ${newStudent.classDivisionName}`);
    return newStudent;
  };

  const updateStudent = (id: string, updates: Partial<Student>) => {
    setStudents((prev) => {
      const updated = prev.map((s) => (s.id === id ? { ...s, ...updates } : s));
      persistState({ students: updated });
      return updated;
    });
  };

  const deleteStudent = (id: string) => {
    setStudents((prev) => {
      const updated = prev.filter((s) => s.id !== id);
      persistState({ students: updated });
      return updated;
    });
  };

  const addTeacher = (teacherData: Omit<Teacher, "id" | "joinDate">): Teacher => {
    const newTeacher: Teacher = {
      ...teacherData,
      id: `usr-teacher-${Date.now().toString().slice(-3)}`,
      joinDate: new Date().toISOString().split("T")[0],
    };
    setStaff((prev) => {
      const updated = [newTeacher, ...prev];
      persistState({ staff: updated });
      return updated;
    });
    addActivity("TEACHER", "Teacher Added", `${newTeacher.fullName} joined as ${newTeacher.role}`);
    return newTeacher;
  };

  const updateTeacher = (id: string, updates: Partial<Teacher>) => {
    setStaff((prev) => {
      const updated = prev.map((t) => (t.id === id ? { ...t, ...updates } : t));
      persistState({ staff: updated });
      return updated;
    });
  };

  const deleteTeacher = (id: string) => {
    setStaff((prev) => {
      const updated = prev.filter((t) => t.id !== id);
      persistState({ staff: updated });
      return updated;
    });
  };

  const addClassDivision = (divData: Omit<ClassDivision, "id" | "studentCount">): ClassDivision => {
    const newDiv: ClassDivision = {
      ...divData,
      id: `cls-${Date.now().toString().slice(-4)}`,
      studentCount: 0,
    };
    setClassDivisions((prev) => {
      const updated = [...prev, newDiv];
      persistState({ classDivisions: updated });
      return updated;
    });
    addActivity("ACADEMIC", "New Class Created", `Created class: ${newDiv.fullName}`);
    return newDiv;
  };

  const updateClassDivision = (id: string, updates: Partial<ClassDivision>) => {
    setClassDivisions((prev) => {
      const updated = prev.map((c) => (c.id === id ? { ...c, ...updates } : c));
      persistState({ classDivisions: updated });
      return updated;
    });
  };

  const addSubject = (subData: Omit<Subject, "id">): Subject => {
    const newSub: Subject = {
      ...subData,
      id: `sub-${Date.now().toString().slice(-4)}`,
    };
    setSubjects((prev) => {
      const updated = [...prev, newSub];
      persistState({ subjects: updated });
      return updated;
    });
    addActivity("ACADEMIC", "Subject Added", `Added subject ${newSub.name} (${newSub.code})`);
    return newSub;
  };

  const addTimetableSlot = (slotData: Omit<TimetableSlot, "id">): TimetableSlot => {
    const newSlot: TimetableSlot = {
      ...slotData,
      id: `tt-${Date.now().toString().slice(-4)}`,
    };
    setTimetable((prev) => [...prev, newSlot]);
    return newSlot;
  };

  const markAttendance = (
    studentId: string,
    status: AttendanceStatus,
    date: string,
    classDivisionId: string,
    remarks?: string
  ) => {
    const student = students.find((s) => s.id === studentId);
    if (!student) return;

    setAttendanceRecords((prev) => {
      const existingIdx = prev.findIndex(
        (r) => r.studentId === studentId && r.date === date
      );

      let updated: AttendanceRecord[];
      if (existingIdx >= 0) {
        updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          status,
          remarks: remarks !== undefined ? remarks : updated[existingIdx].remarks,
          markedAt: new Date().toISOString(),
        };
      } else {
        const newRecord: AttendanceRecord = {
          id: `att-${Date.now()}-${studentId}`,
          date,
          studentId,
          studentName: student.fullName,
          rollNumber: student.rollNumber,
          admissionNumber: student.admissionNumber,
          classDivisionId,
          status,
          remarks,
          markedAt: new Date().toISOString(),
        };
        updated = [newRecord, ...prev];
      }
      persistState({ attendanceRecords: updated });
      return updated;
    });
  };

  const bulkMarkAttendance = (
    classDivisionId: string,
    date: string,
    status: AttendanceStatus
  ) => {
    const classStudents = students.filter((s) => s.classDivisionId === classDivisionId);
    setAttendanceRecords((prev) => {
      const recordMap = new Map(prev.map((r) => [`${r.studentId}_${r.date}`, r]));

      classStudents.forEach((student) => {
        const key = `${student.id}_${date}`;
        recordMap.set(key, {
          id: recordMap.get(key)?.id || `att-${Date.now()}-${student.id}`,
          date,
          studentId: student.id,
          studentName: student.fullName,
          rollNumber: student.rollNumber,
          admissionNumber: student.admissionNumber,
          classDivisionId,
          status,
          remarks: recordMap.get(key)?.remarks || "",
          markedAt: new Date().toISOString(),
        });
      });

      const updated = Array.from(recordMap.values());
      persistState({ attendanceRecords: updated });
      return updated;
    });

    const cls = classDivisions.find((c) => c.id === classDivisionId);
    addActivity(
      "ATTENDANCE",
      "Bulk Attendance Update",
      `Marked all students ${status} in ${cls?.fullName || "selected class"} for ${date}`
    );
  };

  const saveClassAttendance = (records: AttendanceRecord[]) => {
    setAttendanceRecords((prev) => {
      const recordMap = new Map(prev.map((r) => [`${r.studentId}_${r.date}`, r]));
      records.forEach((r) => {
        recordMap.set(`${r.studentId}_${r.date}`, r);
      });
      const updated = Array.from(recordMap.values());
      persistState({ attendanceRecords: updated });
      return updated;
    });

    addActivity(
      "ATTENDANCE",
      "Attendance Saved",
      `Saved attendance records for ${records.length} students`
    );
  };

  const getAttendanceForClassAndDate = (classDivisionId: string, date: string): AttendanceRecord[] => {
    const classStudents = students.filter((s) => s.classDivisionId === classDivisionId);
    const existing = attendanceRecords.filter(
      (r) => r.classDivisionId === classDivisionId && r.date === date
    );

    // Merge with students that might not have a record yet (default to PRESENT)
    const existingMap = new Map(existing.map((r) => [r.studentId, r]));

    return classStudents.map((st) => {
      if (existingMap.has(st.id)) {
        return existingMap.get(st.id)!;
      }
      return {
        id: `att-tmp-${st.id}`,
        date,
        studentId: st.id,
        studentName: st.fullName,
        rollNumber: st.rollNumber,
        admissionNumber: st.admissionNumber,
        classDivisionId,
        status: "PRESENT",
        remarks: "",
        markedAt: new Date().toISOString(),
      };
    });
  };

  const addActivity = (
    type: ActivityItem["type"],
    title: string,
    description: string
  ) => {
    const newAct: ActivityItem = {
      id: `act-${Date.now()}`,
      timestamp: "Just now",
      type,
      title,
      description,
      actor: "Current User",
    };
    setActivities((prev) => [newAct, ...prev.slice(0, 19)]);
  };

  const resetStore = () => {
    localStorage.removeItem(STORAGE_KEY);
    setInstitution(initialInstitution);
    setStudents(initialStudents);
    setStaff(initialStaff);
    setClassDivisions(initialClassDivisions);
    setSubjects(initialSubjects);
    setTimetable(initialTimetable);
    setAttendanceRecords(initialAttendanceRecords);
    setActivities(initialActivities);
  };

  // Derive dynamic metrics
  const activeStudents = students.filter((s) => s.status === "ACTIVE").length;
  const activeTeachers = staff.filter((s) => s.isActive && s.role === "TEACHER").length;
  const todayStr = new Date().toISOString().split("T")[0];
  const todayRecords = attendanceRecords.filter((r) => r.date === todayStr);
  const todaySummary = computeAttendanceSummary(todayRecords, todayRecords.length);

  const metrics: DashboardMetrics = {
    totalStudents: students.length,
    activeStudents,
    totalTeachers: staff.length,
    activeTeachers,
    totalClasses: classDivisions.length,
    totalSubjects: subjects.length,
    overallAttendanceRate: 94.8,
    todayPresentCount: todaySummary.present,
    todayAbsentCount: todaySummary.absent,
    todayLateCount: todaySummary.late,
  };

  return (
    <MockStoreContext.Provider
      value={{
        institution,
        students,
        staff,
        classDivisions,
        subjects,
        timetable,
        attendanceRecords,
        activities,
        weeklyTrend: weeklyAttendanceTrend,
        classComparison: classAttendanceComparison,
        updateInstitution,
        addStudent,
        updateStudent,
        deleteStudent,
        addTeacher,
        updateTeacher,
        deleteTeacher,
        addClassDivision,
        updateClassDivision,
        addSubject,
        addTimetableSlot,
        markAttendance,
        bulkMarkAttendance,
        saveClassAttendance,
        getAttendanceForClassAndDate,
        metrics,
        resetStore,
      }}
    >
      {children}
    </MockStoreContext.Provider>
  );
}

export function useMockStore() {
  const context = useContext(MockStoreContext);
  if (!context) {
    throw new Error("useMockStore must be used within a MockStoreProvider");
  }
  return context;
}
