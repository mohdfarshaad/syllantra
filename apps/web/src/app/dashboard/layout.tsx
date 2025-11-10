"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { MENU_ITEMS } from "@/lib/constants";
import {
  BarChart,
  Bell,
  Calendar,
  ChevronDown,
  GraduationCap,
  Home,
  LogOut,
  Menu,
  School,
  Search,
  Settings,
  User,
  Users,
} from "lucide-react";
import { useState } from "react";
import { UserRole } from "@/lib/types";

interface DashboardLayoutProps {
  children: React.ReactNode;
  role: UserRole;
}

export default function DashboardLayout({
  children,
  role,
}: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [currentPage, setCurrentPage] = useState("dashboard");
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfile, setShowProfile] = useState(false);

  const menuItems = {
    superAdmin: [
      { icon: Home, label: "Dashboard", key: "dashboard" },
      { icon: School, label: "Organizations", key: "organizations" },
      { icon: Settings, label: "Settings", key: "settings" },
    ],
    orgAdmin: [
      { icon: Home, label: "Dashboard", key: "dashboard" },
      { icon: Users, label: "Teachers", key: "teachers" },
      { icon: Calendar, label: "Students", key: "students" },
      { icon: Calendar, label: "Class & Division", key: "Class & Division" },
      { icon: Calendar, label: "Timetable", key: "timetable" },
      { icon: Calendar, label: "Reports", key: "reports" },
      { icon: Settings, label: "Settings", key: "settings" },
    ],
    teacher: [
      { icon: Home, label: "Dashboard", key: "dashboard" },
      { icon: Users, label: "Cohorts", key: "cohorts" },
      { icon: Calendar, label: "Timetable", key: "timetable" },
      { icon: BarChart, label: "Reports", key: "reports" },
      { icon: Settings, label: "Settings", key: "settings" },
    ],
  };

  const items = MENU_ITEMS[role] || menuItems.orgAdmin;

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? "w-64" : "w-20"
        } bg-white border-r transition-all duration-300 flex flex-col`}
      >
        <div className="p-4 border-b flex items-center justify-between">
          {sidebarOpen && (
            <div className="flex items-center space-x-2">
              <GraduationCap className="h-8 w-8 text-blue-600" />
              <span className="font-bold text-lg">Cohort360</span>
            </div>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {items.map((item) => (
            <button
              key={item.key}
              onClick={() => setCurrentPage(item.key)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg transition-colors ${
                currentPage === item.key
                  ? "bg-blue-50 text-blue-600"
                  : "text-gray-600 hover:bg-gray-50"
              }`}
            >
              <item.icon className="h-5 w-5" />
              {sidebarOpen && <span className="font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t">
          <button className="w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors">
            <LogOut className="h-5 w-5" />
            {sidebarOpen && <span className="font-medium">Logout</span>}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        <header className="bg-white border-b h-16 flex items-center justify-between px-6">
          <div className="flex items-center flex-1 max-w-2xl">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search courses, students, content..."
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <Dialog
              open={showNotifications}
              onOpenChange={setShowNotifications}
            >
              <DialogTrigger asChild>
                <button className="relative p-2 hover:bg-gray-100 rounded-lg">
                  <Bell className="h-5 w-5 text-gray-600" />
                  <span className="absolute top-1 right-1 h-2 w-2 bg-red-500 rounded-full"></span>
                </button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Notifications</DialogTitle>
                  <DialogDescription>
                    You have 3 unread notifications
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  {[
                    { title: "New course enrollment", time: "5 min ago" },
                    { title: "Assignment submitted", time: "1 hour ago" },
                    { title: "New message received", time: "2 hours ago" },
                  ].map((notif, idx) => (
                    <div key={idx} className="p-3 bg-blue-50 rounded-lg">
                      <p className="font-medium text-sm">{notif.title}</p>
                      <p className="text-xs text-gray-500 mt-1">{notif.time}</p>
                    </div>
                  ))}
                </div>
              </DialogContent>
            </Dialog>

            <div className="relative">
              <button
                onClick={() => setShowProfile(!showProfile)}
                className="flex items-center space-x-3 p-2 hover:bg-gray-100 rounded-lg"
              >
                <div className="h-8 w-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-medium">
                  JD
                </div>
                <ChevronDown className="h-4 w-4 text-gray-600" />
              </button>
              {showProfile && (
                <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg py-2 z-50">
                  <button className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-2">
                    <User className="h-4 w-4" />
                    <span>Profile</span>
                  </button>
                  <button className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-2">
                    <Settings className="h-4 w-4" />
                    <span>Settings</span>
                  </button>
                  <button className="w-full px-4 py-2 text-left hover:bg-gray-50 flex items-center space-x-2 text-red-600">
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 overflow-y-auto p-6">{children}</main>
      </div>
    </div>
  );
}
