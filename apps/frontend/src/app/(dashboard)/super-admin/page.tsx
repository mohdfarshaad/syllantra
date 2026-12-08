"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  getOrganizationsOverviewAction,
  getPlatformStatsAction,
} from "@/lib/actions/organizations";
import type {
  OrganizationOverview,
  PlatformStats,
} from "@/lib/types/organization.type";
import { OrganizationStatus } from "@/lib/types/organization.type";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Building2,
  Users,
  GraduationCap,
  ClipboardCheck,
  ArrowUpRight,
  Plus,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";

export default function SuperAdminDashboard() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [organizations, setOrganizations] = useState<OrganizationOverview[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);

    try {
      const [statsResult, overviewResult] = await Promise.all([
        getPlatformStatsAction(),
        getOrganizationsOverviewAction(),
      ]);

      if (!statsResult.ok) {
        setError(statsResult.error.message);
        return;
      }

      if (!overviewResult.ok) {
        setError(overviewResult.error.message);
        return;
      }

      setStats(statsResult.data);
      setOrganizations(overviewResult.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const kpis = [
    {
      label: "Institutions",
      value: stats?.totalOrganizations ?? 0,
      hint: `${stats?.totalSchools ?? 0} schools · ${stats?.totalColleges ?? 0} colleges`,
      icon: Building2,
      tone: "text-indigo-600",
    },
    {
      label: "Students",
      value: stats?.totalStudents ?? 0,
      hint: `${stats?.totalClasses ?? 0} classes · ${stats?.totalSubjects ?? 0} subjects`,
      icon: GraduationCap,
      tone: "text-blue-600",
    },
    {
      label: "Accounts",
      value: stats?.totalUsers ?? 0,
      hint: `${stats?.totalTeachers ?? 0} teachers`,
      icon: Users,
      tone: "text-emerald-600",
    },
    {
      label: "Present today",
      value: stats?.todayAttendance.percentage ?? 0,
      suffix: "%",
      hint: `${stats?.todayAttendance.total ?? 0} records marked`,
      icon: ClipboardCheck,
      tone: "text-amber-600",
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
              Super Admin Console
            </h1>
            <Badge variant="outline" className="text-purple-600 border-purple-300 text-xs">
              Platform
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground mt-1">
            Live platform statistics, institution directory, and tenant provisioning.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => void load()}
            disabled={loading}
            className="text-xs h-9"
          >
            <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            asChild
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs h-9 shadow-sm"
          >
            <Link href="/super-admin/schools/new">
              <Plus className="h-4 w-4 mr-1.5" />
              New Institution
            </Link>
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {stats && stats.pendingOrganizations > 0 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 dark:border-amber-900/60 dark:bg-amber-950/30">
          <div className="flex items-start gap-2">
            <ShieldAlert className="h-4 w-4 text-amber-600 dark:text-amber-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-xs font-semibold text-amber-800 dark:text-amber-300">
                {stats.pendingOrganizations} institution
                {stats.pendingOrganizations === 1 ? "" : "s"} awaiting approval
              </p>
              <p className="text-[11px] text-amber-800/80 dark:text-amber-300/80 mt-0.5">
                These administrators cannot sign in until you review the
                onboarding request.
              </p>
            </div>
          </div>
          <Button
            asChild
            size="sm"
            variant="outline"
            className="h-8 text-xs border-amber-300 dark:border-amber-800 shrink-0"
          >
            <Link href="/super-admin/schools">Review institutions</Link>
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((kpi) => (
          <Card key={kpi.label} className="border-border/80">
            <CardContent className="p-5">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {kpi.label}
              </span>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-3xl font-extrabold text-foreground">
                  {loading ? "—" : kpi.value}
                  {kpi.suffix}
                </span>
                <kpi.icon className={`h-5 w-5 ${kpi.tone}`} />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{kpi.hint}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border/80 shadow-xs">
        <CardHeader className="py-3 px-4 border-b flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-bold">Institutions</CardTitle>
            <CardDescription className="text-xs">
              Every tenant on this Syllantra deployment with live counts
            </CardDescription>
          </div>
          <Button asChild variant="outline" size="sm" className="h-8 text-xs">
            <Link href="/super-admin/schools">Manage all</Link>
          </Button>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-muted/50 border-b text-muted-foreground uppercase text-[10px] font-semibold tracking-wider">
                <tr>
                  <th className="py-3 px-4">Institution</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Students</th>
                  <th className="py-3 px-4">Accounts</th>
                  <th className="py-3 px-4">Present today</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground">
                      Loading institutions...
                    </td>
                  </tr>
                ) : organizations.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-muted-foreground">
                      No institutions have been provisioned yet.
                    </td>
                  </tr>
                ) : (
                  organizations.map((organization) => (
                    <tr key={organization.id} className="hover:bg-muted/30">
                      <td className="py-3 px-4 font-bold text-foreground">
                        <div className="flex items-center gap-2.5">
                          <div className="h-7 w-7 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center font-bold text-xs shrink-0">
                            <Building2 className="h-4 w-4" />
                          </div>
                          <span>{organization.title}</span>
                          {organization.status === OrganizationStatus.PENDING && (
                            <Badge
                              variant="outline"
                              className="text-[9px] border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300"
                            >
                              Pending
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 font-medium">
                        {organization.type ?? "—"}
                      </td>
                      <td className="py-3 px-4 font-semibold">
                        {organization.totalStudents}
                      </td>
                      <td className="py-3 px-4 font-semibold">
                        {organization._count?.users ?? 0}
                      </td>
                      <td className="py-3 px-4">
                        <span className="font-semibold">
                          {organization.todayAttendance.percentage}%
                        </span>
                        <span className="text-muted-foreground">
                          {" "}
                          ({organization.todayAttendance.present}/
                          {organization.todayAttendance.total})
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Button
                          asChild
                          variant="ghost"
                          size="sm"
                          className="text-xs h-7 text-primary"
                        >
                          <Link href={`/super-admin/schools/${organization.id}`}>
                            View <ArrowUpRight className="h-3 w-3 ml-1" />
                          </Link>
                        </Button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
