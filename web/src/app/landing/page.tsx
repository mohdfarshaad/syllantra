"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ArrowRight,
  Award,
  BarChart,
  BookOpen,
  GraduationCap,
  MessageSquare,
  School,
  Video,
} from "lucide-react";

export default function LandingPage({ onNavigate }) {
  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50">
      {/* Navbar */}
      <nav className="border-b bg-white/80 backdrop-blur-sm fixed w-full z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <GraduationCap className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Cohort 360
              </span>
            </div>
            <div className="hidden md:flex space-x-8">
              <a
                href="#features"
                className="text-gray-600 hover:text-blue-600 transition"
              >
                Features
              </a>
              <a
                href="#about"
                className="text-gray-600 hover:text-blue-600 transition"
              >
                About
              </a>
              <a
                href="#pricing"
                className="text-gray-600 hover:text-blue-600 transition"
              >
                Pricing
              </a>
            </div>
            <div className="flex space-x-3">
              <Button variant="ghost" onClick={() => onNavigate("login")}>
                Login
              </Button>
              <Button
                onClick={() => onNavigate("register")}
                className="bg-blue-600 hover:bg-blue-700"
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Empower Learning with
            <span className="block bg-linear-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Smart LMS Management
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Comprehensive learning management system for organizations,
            teachers, and administrators. Streamline education delivery and
            track progress seamlessly.
          </p>
          <div className="flex justify-center space-x-4">
            <Button
              size="lg"
              onClick={() => onNavigate("register")}
              className="bg-blue-600 hover:bg-blue-700"
            >
              Start Free Trial <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button size="lg" variant="outline">
              Watch Demo
            </Button>
          </div>
        </div>

        {/* Features Grid */}
        <div className="max-w-7xl mx-auto mt-24 grid md:grid-cols-3 gap-8">
          {[
            {
              icon: School,
              title: "Multi-Role Access",
              desc: "Tailored dashboards for admins, teachers, and organizations",
            },
            {
              icon: BookOpen,
              title: "Course Management",
              desc: "Create, organize, and deliver engaging course content",
            },
            {
              icon: BarChart,
              title: "Analytics & Insights",
              desc: "Track performance and progress with detailed reports",
            },
            {
              icon: Video,
              title: "Live Classes",
              desc: "Conduct interactive virtual sessions seamlessly",
            },
            {
              icon: Award,
              title: "Certifications",
              desc: "Issue and manage digital certificates automatically",
            },
            {
              icon: MessageSquare,
              title: "Communication Hub",
              desc: "Built-in messaging and announcement system",
            },
          ].map((feature, idx) => (
            <Card
              key={idx}
              className="border-2 hover:border-blue-300 transition-all hover:shadow-lg"
            >
              <CardHeader>
                <feature.icon className="h-12 w-12 text-blue-600 mb-4" />
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.desc}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
