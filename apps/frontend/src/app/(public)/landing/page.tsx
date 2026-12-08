"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BRAND } from "@/config/brand";
import { BrandLogo } from "@/components/brand-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  ArrowRight,
  ClipboardCheck,
  GraduationCap,
  Users,
  Calendar,
  Layers,
  BookOpen,
  ShieldCheck,
  CheckCircle2,
  Lock,
  Building2,
  UserCog,
} from "lucide-react";

const MODULES = [
  {
    icon: ClipboardCheck,
    color: "text-indigo-600 bg-indigo-500/10",
    title: "Daily Attendance Workspace",
    desc: "Mark a class roster as Present, Absent, Late, or Excused, add remarks, and review the saved summary for any date.",
  },
  {
    icon: GraduationCap,
    color: "text-blue-600 bg-blue-500/10",
    title: "Student Records",
    desc: "Track admission and roll numbers, guardian contacts, class assignment, admission dates, and overall attendance rate.",
  },
  {
    icon: Users,
    color: "text-emerald-600 bg-emerald-500/10",
    title: "Faculty Accounts",
    desc: "Create teacher sign-in accounts inside your institution, then disable, reactivate, or remove access when needed.",
  },
  {
    icon: Layers,
    color: "text-purple-600 bg-purple-500/10",
    title: "Classes & Divisions",
    desc: "Define grade levels and divisions that group students for attendance and timetabling, with duplicate protection.",
  },
  {
    icon: BookOpen,
    color: "text-amber-600 bg-amber-500/10",
    title: "Subject Catalog",
    desc: "Maintain the subjects your institution offers, each with an optional code, and see where they are scheduled.",
  },
  {
    icon: Calendar,
    color: "text-rose-600 bg-rose-500/10",
    title: "Timetable Scheduling",
    desc: "Build the weekly period grid per class with subject, teacher, and times. A slot can only be used once per class and day.",
  },
];

const SECURITY_POINTS = [
  {
    icon: Building2,
    title: "Tenant isolation",
    desc: "Every student, class, subject, timetable slot, and attendance record is scoped to one institution.",
  },
  {
    icon: UserCog,
    title: "Role boundaries",
    desc: "Super administrators manage institutions. Institution administrators manage their own staff and academic data. Teachers work within their institution.",
  },
  {
    icon: Lock,
    title: "Cookie-based sessions",
    desc: "Sign-in uses httpOnly access and refresh cookies, with rotation and server-side role checks on every protected endpoint.",
  },
];

export default function LandingPage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary/20">
      <nav className="border-b border-border/80 bg-background/80 backdrop-blur-md fixed w-full z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <BrandLogo size="md" href="/landing" />

            <div className="hidden md:flex items-center space-x-8 text-xs font-semibold text-muted-foreground">
              <a href="#features" className="hover:text-foreground transition-colors">
                Modules
              </a>
              <a href="#security" className="hover:text-foreground transition-colors">
                Security
              </a>
              <a href="#about" className="hover:text-foreground transition-colors">
                About
              </a>
            </div>

            <div className="flex items-center space-x-3">
              <ThemeToggle />
              <Button
                variant="ghost"
                size="sm"
                onClick={() => router.push("/login")}
                className="text-xs font-semibold cursor-pointer"
              >
                Sign In
              </Button>
              <Button
                size="sm"
                onClick={() => router.push("/register")}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs shadow-xs cursor-pointer"
              >
                Register Institution <ArrowRight className="h-3.5 w-3.5 ml-1" />
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(99,102,241,0.12),transparent_60%)] pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center space-y-6 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-700 dark:text-indigo-400 text-xs font-semibold">
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>{BRAND.name} v{BRAND.version}</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-foreground leading-[1.15]">
            Modern Education Management & <br className="hidden sm:inline" />
            <span className="bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 bg-clip-text text-transparent">
              Daily Attendance Operations
            </span>
          </h1>

          <p className="text-sm sm:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            {BRAND.description}
          </p>

          <div className="flex flex-wrap justify-center items-center gap-3 pt-2">
            <Button
              size="lg"
              onClick={() => router.push("/login")}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs sm:text-sm h-11 px-6 shadow-sm cursor-pointer"
            >
              Sign In to Your Institution <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button
              size="lg"
              variant="outline"
              onClick={() => router.push("/register")}
              className="text-xs sm:text-sm h-11 px-6 cursor-pointer"
            >
              Create an Institution Account
            </Button>
          </div>

          <div className="pt-10 max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            <div className="p-4 rounded-xl border border-border/70 bg-card/60 backdrop-blur-sm">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase">
                Attendance
              </span>
              <p className="text-lg font-black text-indigo-600 mt-1">
                Daily register
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Class rosters with saved summaries
              </p>
            </div>
            <div className="p-4 rounded-xl border border-border/70 bg-card/60 backdrop-blur-sm">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase">
                Timetable
              </span>
              <p className="text-lg font-black text-foreground mt-1">
                Weekly periods
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Subject, teacher, and time per slot
              </p>
            </div>
            <div className="p-4 rounded-xl border border-border/70 bg-card/60 backdrop-blur-sm">
              <span className="text-[11px] font-semibold text-muted-foreground uppercase">
                Access
              </span>
              <p className="text-lg font-black text-emerald-600 mt-1">
                Role-scoped
              </p>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                Institution-level data isolation
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        id="features"
        className="py-20 px-4 sm:px-6 lg:px-8 border-t border-border/80 bg-muted/20"
      >
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <Badge variant="outline" className="text-indigo-600 border-indigo-200">
              Integrated Modules
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
              Built Around the Academic Day
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              The platform covers the data your institution records every day:
              students, classes, faculty, subjects, schedules, and attendance.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {MODULES.map((feature) => (
              <Card
                key={feature.title}
                className="border-border/80 hover:shadow-md transition-shadow"
              >
                <CardHeader>
                  <div
                    className={`h-11 w-11 rounded-xl ${feature.color} flex items-center justify-center mb-3`}
                  >
                    <feature.icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-base font-bold text-foreground">
                    {feature.title}
                  </CardTitle>
                  <CardDescription className="text-xs text-muted-foreground leading-relaxed">
                    {feature.desc}
                  </CardDescription>
                </CardHeader>
              </Card>
            ))}
          </div>

          <div className="text-center">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="text-xs font-semibold"
            >
              <Link href="/login">
                Sign in to use these modules <ArrowRight className="h-3 w-3 ml-1" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section
        id="security"
        className="py-20 px-4 sm:px-6 lg:px-8 border-t border-border/80"
      >
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <Badge variant="outline" className="text-emerald-600 border-emerald-200">
              <ShieldCheck className="h-3 w-3 mr-1" />
              Security Model
            </Badge>
            <h2 className="text-3xl font-extrabold tracking-tight text-foreground">
              Scoped by Institution and Role
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Access is enforced on the API, not just hidden in the interface.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {SECURITY_POINTS.map((point) => (
              <Card key={point.title} className="border-border/80">
                <CardContent className="p-5 space-y-2">
                  <point.icon className="h-5 w-5 text-indigo-600" />
                  <h3 className="text-sm font-bold text-foreground">
                    {point.title}
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {point.desc}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section
        id="about"
        className="py-16 px-4 sm:px-6 lg:px-8 border-t border-border/80 bg-muted/20"
      >
        <div className="max-w-3xl mx-auto text-center space-y-3">
          <h2 className="text-2xl font-extrabold tracking-tight text-foreground">
            About {BRAND.name}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
            {BRAND.name} is an education management platform for schools and
            colleges. Institution administrators register their organization,
            configure its profile, and manage their own staff, students, classes,
            subjects, timetable, and attendance. Platform administrators oversee
            the institutions on the deployment.
          </p>
          <p className="text-xs text-muted-foreground">
            Need help accessing your account? Contact{" "}
            <a
              href={`mailto:${BRAND.supportEmail}`}
              className="text-indigo-600 underline"
            >
              {BRAND.supportEmail}
            </a>
            .
          </p>
        </div>
      </section>

      <footer className="border-t border-border/80 bg-card py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="space-y-3">
              <BrandLogo size="md" />
              <p className="text-xs text-muted-foreground leading-relaxed">
                {BRAND.description}
              </p>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                Get Started
              </h3>
              <ul className="space-y-1.5 text-xs text-muted-foreground">
                <li>
                  <Link href="/login" className="hover:text-foreground">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="hover:text-foreground">
                    Register an Institution
                  </Link>
                </li>
                <li>
                  <Link
                    href="/forgot-password"
                    className="hover:text-foreground"
                  >
                    Password Help
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                Platform
              </h3>
              <p className="text-xs text-muted-foreground">
                Multi-tenant education management with role-scoped access for
                platform administrators, institution administrators, and
                teachers.
              </p>
              <div className="pt-2">
                <Button
                  asChild
                  size="sm"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs h-8"
                >
                  <Link href="/login">Enter Your Workspace</Link>
                </Button>
              </div>
            </div>
          </div>

          <div className="border-t border-border/60 mt-8 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-2">
            <p>
              &copy; {BRAND.copyrightYear} {BRAND.name}. All rights reserved.
            </p>
            <p>{BRAND.tagline}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
