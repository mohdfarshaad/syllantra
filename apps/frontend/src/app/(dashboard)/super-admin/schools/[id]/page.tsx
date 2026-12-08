"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  approveOrganizationAction,
  deleteOrganizationAction,
  getOrganizationAction,
  rejectOrganizationAction,
} from "@/lib/actions/organizations";
import type { Organization } from "@/lib/types/organization.type";
import { OrganizationStatus } from "@/lib/types/organization.type";
import {
  ORGANIZATION_STATUS_LABELS,
  ORGANIZATION_STATUS_STYLES,
} from "@/lib/organization-status";
import { Loading } from "@/components/loading";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  CalendarDays,
  Mail,
  Phone,
  MapPin,
  Globe,
  Users,
  GraduationCap,
  Building,
  FileText,
  Edit,
  ArrowLeft,
  Trash2,
  ClipboardCheck,
  ShieldCheck,
  ShieldX,
  Clock,
} from "lucide-react";

function InfoRow({
  icon: Icon,
  label,
  value,
  mono,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="h-4 w-4 text-muted-foreground mt-0.5" />
      <div className="min-w-0">
        <p className="text-[11px] text-muted-foreground">{label}</p>
        <p
          className={`text-sm font-medium break-words ${
            mono ? "font-mono bg-muted px-1.5 py-0.5 rounded" : ""
          }`}
        >
          {value}
        </p>
      </div>
    </div>
  );
}

export default function SchoolDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isReviewing, setIsReviewing] = useState(false);
  const [reviewNote, setReviewNote] = useState("");

  const load = useCallback(async () => {
    if (!id) return;

    setLoading(true);
    setError(null);

    const result = await getOrganizationAction(id);

    if (!result.ok) {
      setError(result.error.message);
    } else {
      setOrganization(result.data);
    }

    setLoading(false);
  }, [id]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleDelete = async () => {
    if (!organization) return;

    const confirmed = window.confirm(
      `Delete "${organization.title}"? This permanently removes its users, students, classes, subjects, and attendance records.`,
    );

    if (!confirmed) return;

    setIsDeleting(true);

    const result = await deleteOrganizationAction(organization.id);

    if (!result.ok) {
      toast.error(result.error.message);
      setIsDeleting(false);
      return;
    }

    toast.success("Institution deleted");
    router.replace("/super-admin/schools");
  };

  const handleApprove = async () => {
    if (!organization) return;

    setIsReviewing(true);
    const result = await approveOrganizationAction(organization.id);
    setIsReviewing(false);

    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }

    setOrganization((current) => ({ ...current, ...result.data }));
    setReviewNote("");
    toast.success(`${result.data.title} is approved and can now sign in`);
  };

  const handleReject = async () => {
    if (!organization) return;

    setIsReviewing(true);
    const result = await rejectOrganizationAction(
      organization.id,
      reviewNote.trim() || undefined,
    );
    setIsReviewing(false);

    if (!result.ok) {
      toast.error(result.error.message);
      return;
    }

    setOrganization((current) => ({ ...current, ...result.data }));
    toast.success(`${result.data.title} was marked as rejected`);
  };

  if (loading) return <Loading title="Loading institution details" />;

  if (error) {
    return (
      <div className="space-y-4">
        <Button variant="outline" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4 mr-1.5" /> Back
        </Button>
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      </div>
    );
  }

  if (!organization) {
    return <div className="p-6 text-sm text-muted-foreground">Institution not found.</div>;
  }

  const counts = organization._count;
  const attendance = organization.todayAttendance;

  return (
    <div className="container mx-auto max-w-6xl space-y-6">
      <div className="flex items-center justify-between">
        <Button variant="outline" onClick={() => router.back()} className="flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Button>
        <div className="flex items-center gap-2">
          <Button
            variant="destructive"
            onClick={() => void handleDelete()}
            disabled={isDeleting}
            className="flex items-center gap-2"
          >
            <Trash2 className="h-4 w-4" />
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
          <Button
            onClick={() => router.push(`/super-admin/schools/${organization.id}/edit`)}
            className="flex items-center gap-2"
          >
            <Edit className="h-4 w-4" />
            Edit institution
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <div className="h-24 w-24 rounded-2xl bg-linear-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-3xl font-bold shrink-0">
            {organization.title.charAt(0)}
          </div>
          <div className="text-center sm:text-left space-y-2">
            <CardTitle className="text-2xl font-bold">{organization.title}</CardTitle>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <Badge
                variant="outline"
                className={`gap-1 ${ORGANIZATION_STATUS_STYLES[organization.status]}`}
              >
                {organization.status === OrganizationStatus.PENDING && (
                  <Clock className="h-3 w-3" />
                )}
                {ORGANIZATION_STATUS_LABELS[organization.status]}
              </Badge>
              <Badge variant="secondary">{organization.type ?? "Unspecified"}</Badge>
              {organization.academicYear && (
                <Badge variant="outline">{organization.academicYear}</Badge>
              )}
              <span className="text-xs text-muted-foreground flex items-center gap-1.5">
                <CalendarDays className="h-3.5 w-3.5" />
                Added{" "}
                {new Date(organization.createdAt).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              {organization.bio || "No description provided."}
            </p>
          </div>
        </CardHeader>

        <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-0">
          <div className="rounded-lg border bg-muted/40 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">
                Students
              </span>
              <GraduationCap className="h-4 w-4 text-blue-600" />
            </div>
            <p className="text-2xl font-extrabold mt-1">{organization.totalStudents ?? 0}</p>
          </div>
          <div className="rounded-lg border bg-muted/40 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">
                Accounts
              </span>
              <Users className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="text-2xl font-extrabold mt-1">{counts?.users ?? 0}</p>
          </div>
          <div className="rounded-lg border bg-muted/40 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">
                Classes
              </span>
              <Building className="h-4 w-4 text-indigo-600" />
            </div>
            <p className="text-2xl font-extrabold mt-1">{counts?.classDivisions ?? 0}</p>
          </div>
          <div className="rounded-lg border bg-muted/40 p-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold text-muted-foreground">
                Present today
              </span>
              <ClipboardCheck className="h-4 w-4 text-amber-600" />
            </div>
            <p className="text-2xl font-extrabold mt-1">{attendance?.percentage ?? 0}%</p>
            <p className="text-[10px] text-muted-foreground">
              {attendance?.present ?? 0}/{attendance?.total ?? 0} records
            </p>
          </div>
        </CardContent>
      </Card>

      {organization.status !== OrganizationStatus.APPROVED && (
        <Card className="border-amber-200 dark:border-amber-900/60">
          <CardHeader className="pb-3 border-b">
            <CardTitle className="text-base flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              Onboarding review
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-4 space-y-4">
            <p className="text-xs text-muted-foreground">
              {organization.status === OrganizationStatus.PENDING
                ? "This institution is waiting for platform approval. Its administrator cannot sign in until it is approved."
                : "This institution was rejected. Its administrator cannot sign in. Approving it now re-enables access."}
            </p>

            {organization.status === OrganizationStatus.REJECTED &&
              organization.reviewNote && (
                <div className="rounded-lg border bg-muted/40 px-3 py-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                    Previous decision note
                  </p>
                  <p className="text-xs text-foreground mt-1">
                    {organization.reviewNote}
                  </p>
                </div>
              )}

            <div className="space-y-1.5">
              <label
                htmlFor="reviewNote"
                className="text-xs font-semibold text-foreground"
              >
                Decision note (optional)
              </label>
              <textarea
                id="reviewNote"
                rows={2}
                value={reviewNote}
                onChange={(event) => setReviewNote(event.target.value)}
                placeholder="Reason for rejection or an internal review note"
                className="w-full rounded-lg border border-input bg-background px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-ring/40"
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => void handleApprove()}
                disabled={isReviewing}
                className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                <ShieldCheck className="h-4 w-4 mr-1.5" />
                {isReviewing ? "Saving..." : "Approve institution"}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => void handleReject()}
                disabled={isReviewing}
                className="text-xs"
              >
                <ShieldX className="h-4 w-4 mr-1.5" />
                {isReviewing ? "Saving..." : "Reject institution"}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Contact information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <InfoRow icon={Mail} label="Email" value={organization.email ?? "Not provided"} />
            <InfoRow icon={Phone} label="Phone" value={organization.phone ?? "Not provided"} />
            <InfoRow
              icon={MapPin}
              label="Address"
              value={
                [
                  organization.address,
                  organization.city,
                  organization.state,
                  organization.postalCode,
                  organization.country,
                ]
                  .filter(Boolean)
                  .join(", ") || "Not provided"
              }
            />
            <InfoRow
              icon={Globe}
              label="Website"
              value={organization.website ?? "Not provided"}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Institution details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <InfoRow
              icon={Building}
              label="Registration code"
              value={organization.registrationCode ?? "N/A"}
              mono
            />
            <InfoRow
              icon={FileText}
              label="Affiliation"
              value={organization.affiliation ?? "Not provided"}
            />
            <InfoRow
              icon={Users}
              label="Principal"
              value={organization.principalName ?? "Not provided"}
            />
            <InfoRow
              icon={Users}
              label="Administrator"
              value={
                organization.adminName || organization.adminEmail
                  ? `${organization.adminName ?? ""}${
                      organization.adminEmail ? ` (${organization.adminEmail})` : ""
                    }`
                  : "Not provided"
              }
            />
            <InfoRow
              icon={CalendarDays}
              label="Time zone"
              value={organization.timezone ?? "Not provided"}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
