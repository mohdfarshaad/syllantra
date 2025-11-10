"use client";

import { useState } from "react";
import { UserRole } from "@/lib/types";

import DashboardLayout from "./dashboard/layout";
import DashboardPage from "./dashboard/page";
import { UsersPage } from "./dashboard/users/page";
import StudentsPage from "./dashboard/students/page";
import SchedulePage from "./dashboard/schedules/page";
import SettingsPage from "./dashboard/settings/page";
import { LandingPage } from "./landing/page";
import { LoginPage } from "./auth/login/page";
import { RegisterPage } from "./auth/register/page";

const App = () => {
  const [currentView, setCurrentView] = useState("landing");
  const [userRole, setUserRole] = useState<UserRole>("teacher");

  const handleLogin = (role: UserRole) => {
    setUserRole(role);
    setCurrentView("dashboard");
  };

  const renderPage = (page: string) => {
    switch (page) {
      case "dashboard":
        return <DashboardPage />;
      case "courses":
      case "users":
      case "teachers":
      case "organizations":
        return <UsersPage />;
      case "students":
        return <StudentsPage />;
      case "assignments":
      case "schedule":
      case "events":
        return <SchedulePage />;
      case "analytics":
      case "reports":
      case "settings":
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  if (currentView === "landing") {
    return <LandingPage onNavigate={setCurrentView} />;
  }

  if (currentView === "login") {
    return <LoginPage onNavigate={setCurrentView} onLogin={handleLogin} />;
  }

  if (currentView === "register") {
    return <RegisterPage onNavigate={setCurrentView} />;
  }

  return (
    <DashboardLayout role={userRole}>{renderPage(currentView)}</DashboardLayout>
  );
};

export default App;
