"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { UserRole } from "@/lib/types/user.types";
import {
  Bell,
  BookOpen,
  Calendar,
  ChevronDown,
  FileChartColumn,
  GraduationCap,
  Home,
  LogOut,
  LucideIcon,
  Menu,
  School,
  Search,
  Settings,
  User,
  Users,
  Users2,
} from "lucide-react";
import { ReactNode, useState } from "react";
import { useAuth } from "../providers/AuthProvider";
import { Loading } from "@/components/loading";
import TeachersPage from "./org-admin/teachers/page";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

type Item = { icon: LucideIcon; label: string; key: string };

type MenuItems = Record<string, Item[]>;

function DashboardLayout({ children }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const { user, loading } = useAuth();

  if (loading) return <Loading title="Loading Dashboard..." />;

  if (!user)
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-lg font-medium text-red-600">Unauthorized</div>
      </div>
    );

  const role = user.role as UserRole;

  const menuItems: MenuItems = {
    [UserRole.SUPER_ADMIN]: [
      { icon: Home, label: "Dashboard", key: "dashboard" },
      { icon: School, label: "Organizations", key: "organizations" },
      { icon: Settings, label: "Settings", key: "settings" },
    ],

    [UserRole.ORG_ADMIN]: [
      { icon: Home, label: "Dashboard", key: "dashboard" },
      { icon: Users, label: "Teachers", key: "teachers" },
      { icon: Users2, label: "Students", key: "students" },
      { icon: Calendar, label: "Class & Divisions", key: "class-divisions" },
      { icon: BookOpen, label: "Subjects", key: "subjects" },
      { icon: Calendar, label: "Timetable", key: "timetable" },
      { icon: FileChartColumn, label: "Reports", key: "reports" },
      { icon: Settings, label: "Settings", key: "settings" },
    ],
  } as Record<UserRole, Item[]>;

  const items = menuItems[role];

  if (!items)
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-lg font-medium text-orange-600">
          Role configuration not found for: {role}
        </div>
      </div>
    );
  const renderPageContent = () => {
    let content: ReactNode;

    if (role === UserRole.SUPER_ADMIN) {
      switch (currentPage) {
        case "dashboard":
          content = (
            <div className="p-8 bg-white rounded-xl shadow-lg border border-gray-100">
              <h2 className="text-3xl font-extrabold text-blue-700 mb-4">
                Super Admin Dashboard
              </h2>
              <p className="text-lg text-gray-600">
                Welcome, {user.username}! This area is for high-level system
                management, including organizations and global settings.
              </p>
            </div>
          );
          break;
        case "organizations":
          content = (
            <h2 className="text-4xl font-bold text-gray-800 p-8 bg-white rounded-xl shadow">
              Organization Management View
            </h2>
          );
          break;
        case "settings":
          content = (
            <h2 className="text-4xl font-bold text-gray-800 p-8 bg-white rounded-xl shadow">
              Global Settings Configuration
            </h2>
          );
          break;
      }
    } else if (role === UserRole.ORG_ADMIN) {
      switch (currentPage) {
        case "dashboard":
          content = (
            <div className="p-8 bg-white rounded-xl shadow-lg border border-gray-100">
              <h2 className="text-3xl font-extrabold text-green-700 mb-4">
                Org Admin Dashboard Overview
              </h2>
              <p className="text-lg text-gray-600">
                Manage all operational aspects of your school, including users,
                classes, and timetables.
              </p>
            </div>
          );
          break;
        case "teachers":
        <TeachersPage />;
          break;
        case "students":
          content = (
            <h2 className="text-4xl font-bold text-gray-800 p-8 bg-white rounded-xl shadow">
              Student Roster Management
            </h2>
          );
          break;
        case "class-divisions":
          content = (
            <h2 className="text-4xl font-bold text-gray-800 p-8 bg-white rounded-xl shadow">
              Class & Divisions Setup
            </h2>
          );
          break;
        case "subjects":
          content = (
            <h2 className="text-4xl font-bold text-gray-800 p-8 bg-white rounded-xl shadow">
              Subject Library Configuration
            </h2>
          );
          break;
        case "timetable":
          content = (
            <h2 className="text-4xl font-bold text-gray-800 p-8 bg-white rounded-xl shadow">
              Timetable Creator
            </h2>
          );
          break;
        case "reports":
          content = (
            <h2 className="text-4xl font-bold text-gray-800 p-8 bg-white rounded-xl shadow">
              Organizational Performance Reports
            </h2>
          );
          break;
        case "settings":
          content = (
            <h2 className="text-4xl font-bold text-gray-800 p-8 bg-white rounded-xl shadow">
              Organizational Settings
            </h2>
          );
          break;
      }
    }

    // Default Fallback
    return (
      content || (
        <div className="p-8 bg-gray-200 rounded-xl border border-gray-300">
          <h1 className="text-3xl font-bold text-gray-700 mb-4">
            Welcome, {user.username}!
          </h1>
          <p className="text-lg text-gray-600">
            The current page ({currentPage}) content is not yet defined.
          </p>
        </div>
      )
    );
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-64" : "w-20"
        } bg-white border-r transition-all duration-300 flex flex-col shrink-0`}
      >
        <div className="p-4 border-b flex items-center justify-between">
          {sidebarOpen && (
            <div className="flex items-center space-x-2 overflow-hidden">
              <GraduationCap className="h-8 w-8 text-blue-600 shrink-0" />
              <span className="font-bold text-lg whitespace-nowrap">
                Cohort360
              </span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg shrink-0"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          {/* Item is now defined and ready for map */}
          {items.map((item: Item) => (
            <button
              key={item.key}
              onClick={() => setCurrentPage(item.key)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
                currentPage === item.key
                  ? "bg-blue-100 text-blue-700 font-semibold"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <item.icon className="h-5 w-5 shrink-0" />
              {sidebarOpen && (
                <span className="font-medium whitespace-nowrap">
                  {item.label}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t">
          <button className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors">
            <LogOut className="h-5 w-5 shrink-0" />
            {sidebarOpen && (
              <span className="font-medium whitespace-nowrap">Logout</span>
            )}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <header className="bg-white border-b h-16 flex items-center justify-between px-6 z-10 shadow-sm">
          <div className="flex items-center flex-1 max-w-2xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search courses, students, content..."
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 transition duration-150 ease-in-out"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Dialog
              open={showNotifications}
              onOpenChange={setShowNotifications}
            >
              <DialogTrigger asChild>
                <button className="relative p-2 hover:bg-gray-100 rounded-lg transition-colors">
                  <Bell className="h-5 w-5 text-gray-600" />
                  <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full border-2 border-white"></span>
                </button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Notifications</DialogTitle>
                  <DialogDescription>
                    You have 3 unread notifications
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-3 mt-4">
                  {[
                    { title: "New course enrollment", time: "5 min ago" },
                    { title: "Assignment submitted", time: "1 hour ago" },
                    { title: "New message received", time: "2 hours ago" },
                  ].map((notif, idx) => (
                    <div
                      key={idx}
                      className="p-3 bg-blue-50 rounded-lg border border-blue-200 hover:shadow-md transition"
                    >
                      <p className="font-medium text-sm text-gray-800">
                        {notif.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                    </div>
                  ))}
                </div>
              </DialogContent>
            </Dialog>

            <div className="relative">
              <button
                onClick={() => setShowProfile(!showProfile)}
                className="flex items-center space-x-2 p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <div className="h-9 w-9 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium text-sm border-2 border-white ring-2 ring-blue-300">
                  {/* Safely display initials */}
                  {user.username
                    ? user.username.slice(0, 2).toUpperCase()
                    : "U"}
                </div>
                <div className="hidden sm:block text-sm font-medium text-gray-800">
                  {user.username.split(" ")[0]}
                </div>
                <ChevronDown
                  className="h-4 w-4 text-gray-600 transition-transform duration-200"
                  style={{
                    transform: showProfile ? "rotate(180deg)" : "rotate(0deg)",
                  }}
                />
              </button>
              {showProfile && (
                <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-xl py-2 z-50 animate-in fade-in-0 slide-in-from-top-1">
                  <div className="px-4 py-2 text-sm text-gray-500 border-b mb-1">
                    {user.email}
                  </div>
                  <button className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-2 transition-colors">
                    <User className="h-4 w-4 text-blue-500" />
                    <span>Profile</span>
                  </button>
                  <button className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-2 transition-colors">
                    <Settings className="h-4 w-4 text-gray-500" />
                    <span>Settings</span>
                  </button>
                  <div className="border-t my-1"></div>
                  <button className="w-full px-4 py-2 text-left hover:bg-red-50 flex items-center space-x-2 text-red-600 transition-colors">
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">
          {renderPageContent()}
        </main>
      </div>
    </div>
  );
}

export default DashboardLayout;
