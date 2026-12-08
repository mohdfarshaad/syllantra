"use client";

import React, { useEffect, useState } from "react";
import { useOrgData } from "@/app/providers/OrgDataProvider";
import { OrganizationAPI } from "@/lib/api/organization";
import { getErrorMessage } from "@/lib/api/http";
import type { UpdateOrganizationInput } from "@/lib/types/organization.type";
import { OrgType } from "@/lib/types/organization.type";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { toast } from "sonner";
import {
  Building2,
  MapPin,
  Save,
  RotateCcw,
  ShieldCheck,
  Calendar,
  RefreshCw,
} from "lucide-react";

type SettingsTab = "profile" | "admin" | "academic";

interface SettingsForm {
  title: string;
  type: OrgType;
  affiliation: string;
  registrationCode: string;
  bio: string;
  email: string;
  phone: string;
  website: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  principalName: string;
  adminName: string;
  adminEmail: string;
  adminPhone: string;
  academicYear: string;
  timezone: string;
  logoUrl: string;
}

const EMPTY_FORM: SettingsForm = {
  title: "",
  type: OrgType.SCHOOL,
  affiliation: "",
  registrationCode: "",
  bio: "",
  email: "",
  phone: "",
  website: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
  principalName: "",
  adminName: "",
  adminEmail: "",
  adminPhone: "",
  academicYear: "",
  timezone: "",
  logoUrl: "",
};

export default function InstitutionSettingsPage() {
  const { organization, loading: orgLoading, error: orgError, refresh } =
    useOrgData();

  const [activeTab, setActiveTab] = useState<SettingsTab>("profile");
  const [form, setForm] = useState<SettingsForm>(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!organization) return;

    setForm({
      title: organization.title ?? "",
      type: organization.type ?? OrgType.SCHOOL,
      affiliation: organization.affiliation ?? "",
      registrationCode: organization.registrationCode ?? "",
      bio: organization.bio ?? "",
      email: organization.email ?? "",
      phone: organization.phone ?? "",
      website: organization.website ?? "",
      address: organization.address ?? "",
      city: organization.city ?? "",
      state: organization.state ?? "",
      postalCode: organization.postalCode ?? "",
      country: organization.country ?? "",
      principalName: organization.principalName ?? "",
      adminName: organization.adminName ?? "",
      adminEmail: organization.adminEmail ?? "",
      adminPhone: organization.adminPhone ?? "",
      academicYear: organization.academicYear ?? "",
      timezone: organization.timezone ?? "",
      logoUrl: organization.logoUrl ?? "",
    });
  }, [organization]);

  const update = <K extends keyof SettingsForm>(
    key: K,
    value: SettingsForm[K],
  ) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const resetForm = () => {
    if (!organization) return;

    setForm({
      title: organization.title ?? "",
      type: organization.type ?? OrgType.SCHOOL,
      affiliation: organization.affiliation ?? "",
      registrationCode: organization.registrationCode ?? "",
      bio: organization.bio ?? "",
      email: organization.email ?? "",
      phone: organization.phone ?? "",
      website: organization.website ?? "",
      address: organization.address ?? "",
      city: organization.city ?? "",
      state: organization.state ?? "",
      postalCode: organization.postalCode ?? "",
      country: organization.country ?? "",
      principalName: organization.principalName ?? "",
      adminName: organization.adminName ?? "",
      adminEmail: organization.adminEmail ?? "",
      adminPhone: organization.adminPhone ?? "",
      academicYear: organization.academicYear ?? "",
      timezone: organization.timezone ?? "",
      logoUrl: organization.logoUrl ?? "",
    });
    toast.info("Reverted to the last saved institution profile");
  };

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!form.title.trim()) {
      toast.error("Institution name is required.");
      return;
    }

    const payload: UpdateOrganizationInput = {
      title: form.title.trim(),
      type: form.type,
      affiliation: form.affiliation.trim(),
      registrationCode: form.registrationCode.trim(),
      bio: form.bio.trim(),
      email: form.email.trim() || undefined,
      phone: form.phone.trim(),
      website: form.website.trim(),
      address: form.address.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      postalCode: form.postalCode.trim(),
      country: form.country.trim(),
      principalName: form.principalName.trim(),
      adminName: form.adminName.trim(),
      adminEmail: form.adminEmail.trim() || undefined,
      adminPhone: form.adminPhone.trim(),
      academicYear: form.academicYear.trim(),
      timezone: form.timezone.trim(),
      logoUrl: form.logoUrl.trim(),
    };

    setIsSaving(true);

    try {
      const updated = await OrganizationAPI.updateCurrent(payload);
      toast.success(`${updated.title} settings saved`);
      await refresh();
    } catch (saveError) {
      toast.error(
        getErrorMessage(saveError, "Unable to save institution settings"),
      );
    } finally {
      setIsSaving(false);
    }
  };

  const tabs: { id: SettingsTab; label: string }[] = [
    { id: "profile", label: "General & Contact" },
    { id: "admin", label: "Administrative Leadership" },
    { id: "academic", label: "Academic Configuration" },
  ];

  if (orgLoading && !organization) {
    return (
      <div className="p-8 text-center text-xs text-muted-foreground">
        Loading institution settings...
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 max-w-5xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-foreground">
            Institution Profile &amp; Settings
          </h1>
          <p className="text-xs text-muted-foreground mt-1">
            Update the public profile, leadership contacts, and academic configuration
            for {organization?.title ?? "your institution"}.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={resetForm}
            disabled={isSaving || !organization}
            className="h-9 text-xs text-muted-foreground cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 mr-1" />
            Revert
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => void refresh()}
            disabled={isSaving}
            className="h-9 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5 mr-1" />
            Reload
          </Button>
        </div>
      </div>

      {orgError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {orgError}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-b border-border/80 pb-2">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              activeTab === tab.id
                ? "bg-indigo-600 text-white shadow-xs"
                : "text-muted-foreground hover:text-foreground bg-muted/60"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {activeTab === "profile" && (
          <div className="space-y-6">
            <Card className="border-border/80 shadow-xs">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-indigo-600" />
                  Organization Details
                </CardTitle>
                <CardDescription className="text-xs">
                  Public profile information for your institution.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                      Institution Name *
                    </label>
                    <Input
                      required
                      maxLength={200}
                      value={form.title}
                      onChange={(event) => update("title", event.target.value)}
                      className="h-9 text-xs font-semibold"
                      disabled={isSaving}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                      Institution Type
                    </label>
                    <select
                      value={form.type}
                      onChange={(event) =>
                        update("type", event.target.value as OrgType)
                      }
                      className="h-9 w-full px-3 text-xs rounded-lg border border-input bg-background font-medium"
                      disabled={isSaving}
                    >
                      <option value={OrgType.SCHOOL}>K-12 School</option>
                      <option value={OrgType.COLLEGE}>College / University</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                      Affiliation / Board
                    </label>
                    <Input
                      maxLength={100}
                      value={form.affiliation}
                      onChange={(event) =>
                        update("affiliation", event.target.value)
                      }
                      className="h-9 text-xs"
                      disabled={isSaving}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                      Registration Code
                    </label>
                    <Input
                      maxLength={100}
                      value={form.registrationCode}
                      onChange={(event) =>
                        update("registrationCode", event.target.value)
                      }
                      className="h-9 text-xs font-mono"
                      disabled={isSaving}
                    />
                  </div>

                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                      Logo URL
                    </label>
                    <Input
                      maxLength={255}
                      placeholder="https://cdn.example.com/logo.png"
                      value={form.logoUrl}
                      onChange={(event) => update("logoUrl", event.target.value)}
                      className="h-9 text-xs"
                      disabled={isSaving}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                    Institution Bio / Overview
                  </label>
                  <textarea
                    rows={3}
                    maxLength={300}
                    value={form.bio}
                    onChange={(event) => update("bio", event.target.value)}
                    className="w-full p-2.5 text-xs rounded-lg border border-input bg-background text-foreground"
                    disabled={isSaving}
                  />
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/80 shadow-xs">
              <CardHeader className="pb-3 border-b">
                <CardTitle className="text-base font-bold flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-indigo-600" />
                  Address &amp; Contact Information
                </CardTitle>
                <CardDescription className="text-xs">
                  Physical location and official correspondence channels.
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                      Official Email
                    </label>
                    <Input
                      type="email"
                      value={form.email}
                      onChange={(event) => update("email", event.target.value)}
                      className="h-9 text-xs"
                      disabled={isSaving}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                      Phone Number
                    </label>
                    <Input
                      maxLength={20}
                      value={form.phone}
                      onChange={(event) => update("phone", event.target.value)}
                      className="h-9 text-xs"
                      disabled={isSaving}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                      Website URL
                    </label>
                    <Input
                      maxLength={150}
                      value={form.website}
                      onChange={(event) => update("website", event.target.value)}
                      className="h-9 text-xs"
                      disabled={isSaving}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                      Campus Address
                    </label>
                    <Input
                      maxLength={255}
                      value={form.address}
                      onChange={(event) => update("address", event.target.value)}
                      className="h-9 text-xs"
                      disabled={isSaving}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                      City
                    </label>
                    <Input
                      maxLength={100}
                      value={form.city}
                      onChange={(event) => update("city", event.target.value)}
                      className="h-9 text-xs"
                      disabled={isSaving}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                      State / Province
                    </label>
                    <Input
                      maxLength={100}
                      value={form.state}
                      onChange={(event) => update("state", event.target.value)}
                      className="h-9 text-xs"
                      disabled={isSaving}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                      Postal Code
                    </label>
                    <Input
                      maxLength={20}
                      value={form.postalCode}
                      onChange={(event) =>
                        update("postalCode", event.target.value)
                      }
                      className="h-9 text-xs"
                      disabled={isSaving}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                      Country
                    </label>
                    <Input
                      maxLength={100}
                      value={form.country}
                      onChange={(event) => update("country", event.target.value)}
                      className="h-9 text-xs"
                      disabled={isSaving}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "admin" && (
          <Card className="border-border/80 shadow-xs">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-indigo-600" />
                Administrative Leadership &amp; Point of Contact
              </CardTitle>
              <CardDescription className="text-xs">
                Designated principal and institution administrators. These details are
                directory information, not sign-in accounts.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                    Principal / Head of Institution
                  </label>
                  <Input
                    maxLength={100}
                    value={form.principalName}
                    onChange={(event) =>
                      update("principalName", event.target.value)
                    }
                    className="h-9 text-xs font-semibold"
                    disabled={isSaving}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                    Primary Administrator Name
                  </label>
                  <Input
                    maxLength={100}
                    value={form.adminName}
                    onChange={(event) => update("adminName", event.target.value)}
                    className="h-9 text-xs font-semibold"
                    disabled={isSaving}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                    Administrator Official Email
                  </label>
                  <Input
                    type="email"
                    value={form.adminEmail}
                    onChange={(event) =>
                      update("adminEmail", event.target.value)
                    }
                    className="h-9 text-xs"
                    disabled={isSaving}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                    Administrator Direct Phone
                  </label>
                  <Input
                    maxLength={20}
                    value={form.adminPhone}
                    onChange={(event) =>
                      update("adminPhone", event.target.value)
                    }
                    className="h-9 text-xs"
                    disabled={isSaving}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "academic" && (
          <Card className="border-border/80 shadow-xs">
            <CardHeader className="pb-3 border-b">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <Calendar className="h-4 w-4 text-indigo-600" />
                Academic Term &amp; Localization
              </CardTitle>
              <CardDescription className="text-xs">
                Operating academic year and time zone used across the institution.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                    Active Academic Year
                  </label>
                  <Input
                    maxLength={20}
                    placeholder="e.g. 2025-2026"
                    value={form.academicYear}
                    onChange={(event) =>
                      update("academicYear", event.target.value)
                    }
                    className="h-9 text-xs font-bold"
                    disabled={isSaving}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-muted-foreground uppercase">
                    Institution Timezone
                  </label>
                  <Input
                    maxLength={50}
                    placeholder="e.g. Asia/Kolkata"
                    value={form.timezone}
                    onChange={(event) => update("timezone", event.target.value)}
                    className="h-9 text-xs font-mono"
                    disabled={isSaving}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={resetForm}
            disabled={isSaving || !organization}
            className="text-xs"
          >
            Revert
          </Button>
          <Button
            type="submit"
            disabled={isSaving || !organization}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs h-9 shadow-sm cursor-pointer"
          >
            <Save className="h-4 w-4 mr-1.5" />
            {isSaving ? "Saving..." : "Save Settings"}
          </Button>
        </div>
      </form>
    </div>
  );
}
