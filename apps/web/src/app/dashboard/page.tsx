"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { UserRole } from "@/lib/types";
import {
  Award,
  BarChart,
  BookOpen,
  FileText,
  GraduationCap,
  MessageSquare,
  School,
  Upload,
  Users,
  Video,
} from "lucide-react";

export default function DashboardPage() {
  const role: UserRole = "teacher"; // or dynamically fetched later

  const stats = {
    admin: [
      {
        label: "Total Organizations",
        value: "156",
        icon: School,
        color: "blue",
      },
      { label: "Total Users", value: "12,847", icon: Users, color: "green" },
      {
        label: "Active Courses",
        value: "892",
        icon: BookOpen,
        color: "purple",
      },
      { label: "Revenue", value: "$94,520", icon: BarChart, color: "orange" },
    ],
    teacher: [
      { label: "Active Courses", value: "8", icon: BookOpen, color: "blue" },
      { label: "Total Students", value: "247", icon: Users, color: "green" },
      {
        label: "Assignments Due",
        value: "12",
        icon: FileText,
        color: "orange",
      },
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
      {
        label: "Completion Rate",
        value: "78%",
        icon: BarChart,
        color: "orange",
      },
    ],
  };

  const currentStats = stats[role] || stats.teacher;

  const colorClasses: Record<string, string> = {
    blue: "bg-blue-100 text-blue-600",
    green: "bg-green-100 text-green-600",
    purple: "bg-purple-100 text-purple-600",
    orange: "bg-orange-100 text-orange-600",
  };

  return (
    <>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Upload className="h-4 w-4 mr-2" />
            Quick Action
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {currentStats.map((stat, idx) => (
            <Card key={idx}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">{stat.label}</p>
                    <p className="text-3xl font-bold">{stat.value}</p>
                  </div>
                  <div
                    className={`h-12 w-12 rounded-lg flex items-center justify-center ${
                      colorClasses[stat.color]
                    }`}
                  >
                    <stat.icon className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Activity & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Recent Activity */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest updates and activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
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
                ].map((activity, idx) => (
                  <div
                    key={idx}
                    className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg"
                  >
                    <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                      <activity.icon className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">
                        {activity.action}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {activity.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button className="w-full justify-start" variant="outline">
                <BookOpen className="h-4 w-4 mr-2" />
                Create Course
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <Video className="h-4 w-4 mr-2" />
                Start Live Class
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <FileText className="h-4 w-4 mr-2" />
                Create Assignment
              </Button>
              <Button className="w-full justify-start" variant="outline">
                <MessageSquare className="h-4 w-4 mr-2" />
                Send Announcement
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
