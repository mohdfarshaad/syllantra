import { ActivityItem } from "./types";

export const initialActivities: ActivityItem[] = [
  {
    id: "act-01",
    timestamp: "10 minutes ago",
    type: "ATTENDANCE",
    title: "Attendance marked for Grade 10 - Div A",
    description: "Prof. Sarah Jenkins marked attendance: 8 Present, 2 Absent, 1 Late, 1 Excused.",
    actor: "Prof. Sarah Jenkins",
  },
  {
    id: "act-02",
    timestamp: "45 minutes ago",
    type: "STUDENT",
    title: "New student enrolled",
    description: "Aarav Sharma was registered in Grade 10 - Division A with admission #ADM-2023-0142.",
    actor: "Elena Rostova (Admin)",
  },
  {
    id: "act-03",
    timestamp: "2 hours ago",
    type: "TIMETABLE",
    title: "Timetable updated for Grade 11 Science",
    description: "Period 3 on Tuesday reallocated to Physics Lab with Mr. David Miller.",
    actor: "Elena Rostova (Admin)",
  },
  {
    id: "act-04",
    timestamp: "4 hours ago",
    type: "TEACHER",
    title: "Staff profile updated",
    description: "Ms. Rachel Green was assigned to Grade 10 English Literature.",
    actor: "Elena Rostova (Admin)",
  },
  {
    id: "act-05",
    timestamp: "Yesterday at 15:45",
    type: "ATTENDANCE",
    title: "Daily Attendance finalized",
    description: "School-wide daily attendance closed at 94.8% average attendance rate.",
    actor: "System Automation",
  },
  {
    id: "act-06",
    timestamp: "2 days ago",
    type: "ACADEMIC",
    title: "New Academic Term active",
    description: "Academic Term 2 (Spring Session 2026) officially initiated.",
    actor: "Dr. Arthur Vance (Principal)",
  },
];
