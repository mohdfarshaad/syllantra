// src/lib/constants.ts

import {
  Home,
  BookOpen,
  Users,
  Settings,
  BarChart,
  Calendar,
  FileText,
  School,
  Award,
  MessageSquare,
  Video,
  GraduationCap,
} from "lucide-react";
import {
  MenuItem,
  StatCardProps,
  ActivityItem,
  QuickActionItem,
  Course,
  Student,
  Assignment,
  ScheduleEvent,
  User,
} from "./types";

export const APP_NAME = "EduManage";

export const MENU_ITEMS: Record<string, MenuItem[]> = {
  admin: [
    { icon: Home, label: "Dashboard", href: "/dashboard" },
    {
      icon: School,
      label: "Organizations",
      href: "/dashboard/users?role=organization",
    },
    { icon: Users, label: "Users", href: "/dashboard/users" },
    { icon: BookOpen, label: "Courses", href: "/dashboard/courses" },
    { icon: BarChart, label: "Analytics", href: "/dashboard/analytics" },
    { icon: Settings, label: "Settings", href: "/dashboard/settings" },
  ],
  teacher: [
    { icon: Home, label: "Dashboard", href: "/dashboard" },
    { icon: BookOpen, label: "My Courses", href: "/dashboard/courses" },
    { icon: Users, label: "Students", href: "/dashboard/students" },
    { icon: Calendar, label: "Schedule", href: "/dashboard/schedule" },
    { icon: FileText, label: "Assignments", href: "/dashboard/assignments" },
    { icon: BarChart, label: "Reports", href: "/dashboard/analytics" },
    { icon: Settings, label: "Settings", href: "/dashboard/settings" },
  ],
  organization: [
    { icon: Home, label: "Dashboard", href: "/dashboard" },
    { icon: Users, label: "Teachers", href: "/dashboard/users?role=teacher" },
    { icon: BookOpen, label: "Courses", href: "/dashboard/courses" },
    { icon: BarChart, label: "Analytics", href: "/dashboard/analytics" },
    { icon: Calendar, label: "Events", href: "/dashboard/schedule" },
    { icon: Settings, label: "Settings", href: "/dashboard/settings" },
  ],
};

export const DASHBOARD_STATS: Record<string, StatCardProps[]> = {
  admin: [
    { label: "Total Organizations", value: "156", icon: School, color: "blue" },
    { label: "Total Users", value: "12,847", icon: Users, color: "green" },
    { label: "Active Courses", value: "892", icon: BookOpen, color: "purple" },
    { label: "Revenue", value: "$94,520", icon: BarChart, color: "orange" },
  ],
  teacher: [
    { label: "Active Courses", value: "8", icon: BookOpen, color: "blue" },
    { label: "Total Students", value: "247", icon: Users, color: "green" },
    { label: "Assignments Due", value: "12", icon: FileText, color: "orange" },
    { label: "Avg. Rating", value: "4.8", icon: Award, color: "purple" },
  ],
  organization: [
    { label: "Total Teachers", value: "45", icon: Users, color: "blue" },
    {
      label: "Total Students",
      value: "1,234",
      icon: GraduationCap,
      color: "green",
    },
    { label: "Active Courses", value: "67", icon: BookOpen, color: "purple" },
    { label: "Completion Rate", value: "78%", icon: BarChart, color: "orange" },
  ],
};

export const RECENT_ACTIVITY_ITEMS: ActivityItem[] = [
  {
    action: "New student enrolled in React Masterclass",
    time: "5 min ago",
    icon: Users,
  },
  {
    action: "Assignment submitted for Web Development 101",
    time: "15 min ago",
    icon: FileText,
  },
  {
    action: 'New course "Advanced TypeScript" published',
    time: "1 hour ago",
    icon: BookOpen,
  },
  {
    action: "Live session scheduled for tomorrow",
    time: "2 hours ago",
    icon: Video,
  },
];

export const QUICK_ACTIONS_ITEMS: QuickActionItem[] = [
  { label: "Create Course", icon: BookOpen, href: "/dashboard/courses/create" },
  { label: "Start Live Class", icon: Video, href: "/dashboard/schedule/new" },
  {
    label: "Create Assignment",
    icon: FileText,
    href: "/dashboard/assignments/create",
  },
  {
    label: "Send Announcement",
    icon: MessageSquare,
    href: "/dashboard/messages/new",
  },
];

export const SAMPLE_COURSES: Course[] = [
  {
    id: "c1",
    title: "React Masterclass 1",
    description: "Complete guide to modern React development",
    studentsCount: 247,
    imageUrl: "/images/react-course.jpg",
  },
  {
    id: "c2",
    title: "Advanced TypeScript",
    description: "Deep dive into TypeScript for robust applications",
    studentsCount: 180,
    imageUrl: "/images/ts-course.jpg",
  },
  {
    id: "c3",
    title: "Next.js App Router",
    description: "Build scalable apps with Next.js 13+",
    studentsCount: 310,
    imageUrl: "/images/nextjs-course.jpg",
  },
  {
    id: "c4",
    title: "Python for Data Science",
    description: "Introduction to Python for data analysis",
    studentsCount: 195,
    imageUrl: "/images/python-course.jpg",
  },
  {
    id: "c5",
    title: "Web Development 101",
    description: "Foundational course for aspiring web developers",
    studentsCount: 400,
    imageUrl: "/images/webdev-course.jpg",
  },
  {
    id: "c6",
    title: "Cloud Computing Basics",
    description: "Understand the fundamentals of cloud platforms",
    studentsCount: 120,
    imageUrl: "/images/cloud-course.jpg",
  },
];

export const SAMPLE_USERS: User[] = [
  {
    id: "u1",
    name: "John Doe",
    email: "john@example.com",
    role: "teacher",
    status: "Active",
    avatarInitials: "JD",
  },
  {
    id: "u2",
    name: "Jane Smith",
    email: "jane@example.com",
    role: "admin",
    status: "Active",
    avatarInitials: "JS",
  },
  {
    id: "u3",
    name: "Bob Johnson",
    email: "bob@example.com",
    role: "organization",
    status: "Inactive",
    avatarInitials: "BJ",
  },
  {
    id: "u4",
    name: "Alice Williams",
    email: "alice@example.com",
    role: "teacher",
    status: "Active",
    avatarInitials: "AW",
  },
];

export const SAMPLE_STUDENTS: Student[] = [
  {
    id: "s1",
    name: "Student One",
    email: "student1@example.com",
    enrolledCourses: 5,
    completedCourses: 3,
    avgScore: 87,
    avatarInitials: "S1",
  },
  {
    id: "s2",
    name: "Student Two",
    email: "student2@example.com",
    enrolledCourses: 4,
    completedCourses: 2,
    avgScore: 79,
    avatarInitials: "S2",
  },
  {
    id: "s3",
    name: "Student Three",
    email: "student3@example.com",
    enrolledCourses: 6,
    completedCourses: 4,
    avgScore: 92,
    avatarInitials: "S3",
  },
  {
    id: "s4",
    name: "Student Four",
    email: "student4@example.com",
    enrolledCourses: 3,
    completedCourses: 1,
    avgScore: 70,
    avatarInitials: "S4",
  },
];

export const SAMPLE_ASSIGNMENTS: Assignment[] = [
  {
    id: "a1",
    title: "React Hooks Exercise",
    course: "React Masterclass",
    due: "2025-10-25",
    submissions: 45,
    total: 60,
  },
  {
    id: "a2",
    title: "Python Data Structures",
    course: "Python Advanced",
    due: "2025-10-27",
    submissions: 32,
    total: 45,
  },
  {
    id: "a3",
    title: "CSS Grid Layout",
    course: "Web Design",
    due: "2025-10-30",
    submissions: 28,
    total: 50,
  },
  {
    id: "a4",
    title: "Next.js API Routes",
    course: "Next.js App Router",
    due: "2025-11-05",
    submissions: 50,
    total: 55,
  },
];

export const WEEKLY_SCHEDULE: ScheduleEvent[] = [
  {
    day: "Monday",
    time: "10:00 AM",
    title: "React Advanced Patterns",
    type: "Live Class",
  },
  { day: "Monday", time: "2:00 PM", title: "Office Hours", type: "Meeting" },
  {
    day: "Wednesday",
    time: "11:00 AM",
    title: "Python Workshop",
    type: "Workshop",
  },
  {
    day: "Friday",
    time: "3:00 PM",
    title: "Code Review Session",
    type: "Review",
  },
];

export const UPCOMING_EVENTS: ScheduleEvent[] = [
  {
    date: "Oct 24",
    title: "Assignment Due",
    color: "red",
    time: "N/A",
    type: "Assignment",
  },
  {
    date: "Oct 26",
    title: "Parent Meeting",
    color: "blue",
    time: "N/A",
    type: "Meeting",
  },
  {
    date: "Oct 28",
    title: "Workshop",
    color: "green",
    time: "N/A",
    type: "Workshop",
  },
  {
    date: "Nov 01",
    title: "Exam Week",
    color: "orange",
    time: "N/A",
    type: "Exam",
  },
];

export const ANALYTICS_SUMMARY_STATS: StatCardProps[] = [
  {
    label: "Total Enrollments",
    value: "2,847",
    change: "+12%",
    positive: true,
    icon: Users,
    color: "blue",
  },
  {
    label: "Completion Rate",
    value: "78%",
    change: "+5%",
    positive: true,
    icon: Award,
    color: "green",
  },
  {
    label: "Avg. Score",
    value: "85%",
    change: "-2%",
    positive: false,
    icon: BarChart,
    color: "red",
  },
  {
    label: "Active Users",
    value: "1,234",
    change: "+8%",
    positive: true,
    icon: Users,
    color: "purple",
  },
];

export const ANALYTICS_ENROLLMENT_TRENDS_DATA = [
  40, 65, 55, 80, 70, 90, 85, 95, 88, 92, 100, 105,
];
export const ANALYTICS_TOP_COURSES_DATA: Course[] = [
  {
    id: "tc1",
    title: "React Masterclass",
    studentsCount: 456,
    color: "blue",
    description: "",
  },
  {
    id: "tc2",
    title: "Python for Beginners",
    studentsCount: 389,
    color: "green",
    description: "",
  },
  {
    id: "tc3",
    title: "Web Development 101",
    studentsCount: 312,
    color: "purple",
    description: "",
  },
  {
    id: "tc4",
    title: "Data Science Fundamentals",
    studentsCount: 289,
    color: "orange",
    description: "",
  },
  {
    id: "tc5",
    title: "JavaScript Advanced",
    studentsCount: 267,
    color: "red",
    description: "",
  },
];
