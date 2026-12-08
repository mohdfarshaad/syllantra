"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { listOrganizationsAction } from "@/lib/actions/organizations";
import type {
  Organization,
  OrganizationQuery,
} from "@/lib/types/organization.type";
import { OrganizationStatus, OrgType } from "@/lib/types/organization.type";
import {
  ORGANIZATION_STATUS_LABELS,
  ORGANIZATION_STATUS_STYLES,
} from "@/lib/organization-status";
import type { Pagination } from "@/lib/types/user.types";
import { Loading } from "@/components/loading";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Mail, Phone, Clock } from "lucide-react";

const PAGE_SIZE = 12;

export default function SchoolsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<OrgType | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<
    OrganizationStatus | "ALL"
  >("ALL");
  const [page, setPage] = useState(1);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);

    const query: OrganizationQuery = {
      page,
      limit: PAGE_SIZE,
      search: search.trim() || undefined,
      type: typeFilter === "ALL" ? undefined : typeFilter,
      status: statusFilter === "ALL" ? undefined : statusFilter,
    };

    const result = await listOrganizationsAction(query);

    if (!result.ok) {
      setError(result.error.message);
      setLoading(false);
      return;
    }

    setOrganizations(result.data.organizations);
    setPagination(result.data.pagination);
    setLoading(false);
  }, [page, search, statusFilter, typeFilter]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void load();
    }, 250);

    return () => window.clearTimeout(timer);
  }, [load]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Institutions
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            {pagination
              ? `${pagination.total} institution${pagination.total === 1 ? "" : "s"} on this deployment`
              : "Every institution on this deployment"}
          </p>
        </div>
        <Button asChild className="text-xs h-9">
          <Link href="/super-admin/schools/new">
            <Plus className="h-4 w-4 mr-1.5" />
            New Institution
          </Link>
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(event) => {
              setPage(1);
              setSearch(event.target.value);
            }}
            placeholder="Search by name, code, email, or city"
            className="pl-9 h-10 text-xs"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(event) => {
            setPage(1);
            setTypeFilter(event.target.value as OrgType | "ALL");
          }}
          className="h-10 px-3 text-xs rounded-lg border border-input bg-background font-medium"
        >
          <option value="ALL">All types</option>
          <option value={OrgType.SCHOOL}>Schools</option>
          <option value={OrgType.COLLEGE}>Colleges</option>
        </select>

        <select
          value={statusFilter}
          onChange={(event) => {
            setPage(1);
            setStatusFilter(event.target.value as OrganizationStatus | "ALL");
          }}
          className="h-10 px-3 text-xs rounded-lg border border-input bg-background font-medium"
        >
          <option value="ALL">All statuses</option>
          <option value={OrganizationStatus.PENDING}>Pending review</option>
          <option value={OrganizationStatus.APPROVED}>Approved</option>
          <option value={OrganizationStatus.REJECTED}>Rejected</option>
        </select>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}

      {loading && organizations.length === 0 ? (
        <Loading title="Loading institutions" />
      ) : organizations.length === 0 ? (
        <div className="text-center py-12 border rounded-xl bg-card">
          <h2 className="text-lg font-semibold mb-2">No institutions found</h2>
          <p className="text-xs text-muted-foreground mb-4">
            {search || typeFilter !== "ALL" || statusFilter !== "ALL"
              ? "Try a different search or filter."
              : "Provision your first institution to get started."}
          </p>
          <Button asChild size="sm" className="text-xs">
            <Link href="/super-admin/schools/new">Create institution</Link>
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {organizations.map((organization) => (
            <Card key={organization.id} className="hover:shadow-lg transition-shadow">
              <CardContent className="p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-full bg-linear-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-lg font-bold shrink-0">
                    {organization.title.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-bold text-sm truncate">
                      {organization.title}
                    </h3>
                    <p className="text-[11px] text-muted-foreground truncate">
                      {organization.city || organization.address || "No address"}
                    </p>
                  </div>
                  <div className="ml-auto flex flex-col items-end gap-1">
                    <Badge variant="secondary" className="text-[10px]">
                      {organization.type ?? "—"}
                    </Badge>
                    <Badge
                      variant="outline"
                      className={`text-[10px] gap-1 ${ORGANIZATION_STATUS_STYLES[organization.status]}`}
                    >
                      {organization.status === OrganizationStatus.PENDING && (
                        <Clock className="h-2.5 w-2.5" />
                      )}
                      {ORGANIZATION_STATUS_LABELS[organization.status]}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Affiliation</span>
                    <span className="font-medium truncate">
                      {organization.affiliation ?? "—"}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-muted-foreground">Registration</span>
                    <span className="font-mono truncate">
                      {organization.registrationCode ?? "—"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Mail className="h-3 w-3 shrink-0" />
                    <span className="truncate">{organization.email ?? "—"}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="h-3 w-3 shrink-0" />
                    <span className="truncate">{organization.phone ?? "—"}</span>
                  </div>
                </div>

                <Button asChild className="w-full" variant="outline" size="sm">
                  <Link href={`/super-admin/schools/${organization.id}`}>
                    View institution
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between text-xs">
          <Button
            variant="outline"
            size="sm"
            className="text-xs"
            disabled={page <= 1 || loading}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
          >
            Previous
          </Button>
          <span className="text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            className="text-xs"
            disabled={page >= pagination.totalPages || loading}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
