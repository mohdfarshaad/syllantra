"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BRAND } from "@/config/brand";
import { OrganizationAPI } from "@/lib/api/organization";
import { getErrorMessage } from "@/lib/api/http";
import type { PlatformStats } from "@/lib/types/organization.type";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Building2, Globe, ShieldCheck } from "lucide-react";

export default function SystemSettingsPage() {
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    void (async () => {
      try {
        const data = await OrganizationAPI.getPlatformStats();
        if (!cancelled) setStats(data);
      } catch (loadError) {
        if (!cancelled) {
          setError(getErrorMessage(loadError, "Unable to load platform statistics"));
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const deploymentFacts = [
    { label: "Institutions", value: stats?.totalOrganizations ?? 0 },
    { label: "Schools", value: stats?.totalSchools ?? 0 },
    { label: "Colleges", value: stats?.totalColleges ?? 0 },
    { label: "Accounts", value: stats?.totalUsers ?? 0 },
    { label: "Teachers", value: stats?.totalTeachers ?? 0 },
    { label: "Students", value: stats?.totalStudents ?? 0 },
  ];

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
          Platform Settings
        </h1>
        <p className="text-xs text-muted-foreground mt-1">
          Deployment identity, live platform facts, and security model. Values are read-only
          because they come from configuration and the live database.
        </p>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      <Card className="border-border/80 shadow-xs">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Globe className="h-4 w-4 text-indigo-600" />
            Brand &amp; deployment configuration
          </CardTitle>
          <CardDescription className="text-xs">
            Single source of truth: <code>src/config/brand.ts</code>
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3 rounded-lg border bg-muted/40 space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">
                App name
              </span>
              <p className="font-extrabold text-foreground">{BRAND.name}</p>
            </div>
            <div className="p-3 rounded-lg border bg-muted/40 space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">
                Support email
              </span>
              <p className="font-semibold text-foreground break-all">
                {BRAND.supportEmail}
              </p>
            </div>
            <div className="p-3 rounded-lg border bg-muted/40 space-y-1">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">
                Release version
              </span>
              <p className="font-mono font-semibold text-indigo-600">v{BRAND.version}</p>
            </div>
          </div>
          <p className="text-[11px] text-muted-foreground italic">
            Edit <code>src/config/brand.ts</code> to update application branding across every
            page.
          </p>
        </CardContent>
      </Card>

      <Card className="border-border/80 shadow-xs">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <Building2 className="h-4 w-4 text-indigo-600" />
            Live deployment facts
          </CardTitle>
          <CardDescription className="text-xs">
            Counts read directly from the database for this deployment.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {deploymentFacts.map((fact) => (
              <div key={fact.label} className="p-3 rounded-lg border bg-muted/40 space-y-1">
                <span className="text-[10px] uppercase font-bold text-muted-foreground">
                  {fact.label}
                </span>
                <p className="text-xl font-extrabold text-foreground">
                  {stats ? fact.value : "—"}
                </p>
              </div>
            ))}
          </div>
          <Button asChild variant="outline" size="sm" className="mt-4 text-xs">
            <Link href="/super-admin/schools">Manage institutions</Link>
          </Button>
        </CardContent>
      </Card>

      <Card className="border-border/80 shadow-xs">
        <CardHeader className="pb-3 border-b">
          <CardTitle className="text-base font-bold flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-indigo-600" />
            Security model
          </CardTitle>
          <CardDescription className="text-xs">
            How Syllantra isolates tenants and authorises actions.
          </CardDescription>
        </CardHeader>
        <CardContent className="pt-4 space-y-3 text-xs text-muted-foreground">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">SUPER_ADMIN</Badge>
            <span>Platform-wide institutions and accounts.</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">ORG_ADMIN</Badge>
            <span>Full control inside their own institution only.</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">TEACHER</Badge>
            <span>Attendance and read-only academic data inside their institution.</span>
          </div>
          <p className="pt-2 border-t border-border/60">
            Sessions use httpOnly cookies (<code>syllantra_access_token</code> /{" "}
            <code>syllantra_refresh_token</code>) with rotated refresh tokens. Every organisation
            query is scoped by the authenticated user&apos;s <code>organizationId</code>.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
