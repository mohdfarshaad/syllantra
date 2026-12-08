"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type {
  CreateOrganizationInput,
  Organization,
} from "@/lib/types/organization.type";
import { OrgType } from "@/lib/types/organization.type";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { toast } from "sonner";

type OrganizationFormValues = {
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
};

interface OrganizationFormProps {
  organization?: Organization | null;
  mode: "create" | "edit";
  onSubmit: (data: CreateOrganizationInput) => Promise<void>;
  isSubmitting: boolean;
  onCancel?: () => void;
}

function toFormValues(organization?: Organization | null): OrganizationFormValues {
  return {
    title: organization?.title ?? "",
    type: organization?.type ?? OrgType.SCHOOL,
    affiliation: organization?.affiliation ?? "",
    registrationCode: organization?.registrationCode ?? "",
    bio: organization?.bio ?? "",
    email: organization?.email ?? "",
    phone: organization?.phone ?? "",
    website: organization?.website ?? "",
    address: organization?.address ?? "",
    city: organization?.city ?? "",
    state: organization?.state ?? "",
    postalCode: organization?.postalCode ?? "",
    country: organization?.country ?? "",
    principalName: organization?.principalName ?? "",
    adminName: organization?.adminName ?? "",
    adminEmail: organization?.adminEmail ?? "",
    adminPhone: organization?.adminPhone ?? "",
    academicYear: organization?.academicYear ?? "",
    timezone: organization?.timezone ?? "Asia/Kolkata",
    logoUrl: organization?.logoUrl ?? "",
  };
}

export function OrganizationForm({
  organization,
  mode,
  onSubmit,
  isSubmitting,
  onCancel,
}: OrganizationFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<OrganizationFormValues>(() =>
    toFormValues(organization),
  );

  const handleChange = (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    setFormData((current) => ({
      ...current,
      [name]: value,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.title.trim()) {
      toast.error("Institution name is required");
      return;
    }

    const payload: CreateOrganizationInput = {
      title: formData.title.trim(),
      type: formData.type,
      affiliation: formData.affiliation.trim() || undefined,
      registrationCode: formData.registrationCode.trim() || undefined,
      bio: formData.bio.trim() || undefined,
      email: formData.email.trim() || undefined,
      phone: formData.phone.trim() || undefined,
      website: formData.website.trim() || undefined,
      address: formData.address.trim() || undefined,
      city: formData.city.trim() || undefined,
      state: formData.state.trim() || undefined,
      postalCode: formData.postalCode.trim() || undefined,
      country: formData.country.trim() || undefined,
      principalName: formData.principalName.trim() || undefined,
      adminName: formData.adminName.trim() || undefined,
      adminEmail: formData.adminEmail.trim() || undefined,
      adminPhone: formData.adminPhone.trim() || undefined,
      academicYear: formData.academicYear.trim() || undefined,
      timezone: formData.timezone.trim() || undefined,
      logoUrl: formData.logoUrl.trim() || undefined,
    };

    await onSubmit(payload);
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      router.back();
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-4 md:p-6">
      <div className="bg-card rounded-xl border shadow-sm p-4 md:p-6">
        <div className="mb-8">
          <h1 className="text-2xl font-bold">
            {mode === "edit" ? "Edit Institution" : "Create New Institution"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {mode === "edit"
              ? "Update institution information"
              : "Register a school or college on the Syllantra platform"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* ========== BASIC INFORMATION ========== */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Institution Name *</FieldLabel>
                <Input
                  name="title"
                  placeholder="Enter institution name"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </Field>

              <Field>
                <FieldLabel>Institution Type</FieldLabel>
                <select
                  name="type"
                  value={formData.type}
                  onChange={(event) =>
                    setFormData((current) => ({
                      ...current,
                      type: event.target.value as OrgType,
                    }))
                  }
                  className="h-10 w-full px-2.5 text-sm rounded-lg border border-input bg-background font-medium"
                >
                  <option value={OrgType.SCHOOL}>School</option>
                  <option value={OrgType.COLLEGE}>College / University</option>
                </select>
              </Field>

              <Field>
                <FieldLabel>Affiliation</FieldLabel>
                <Input
                  name="affiliation"
                  placeholder="e.g., CBSE, ICSE"
                  value={formData.affiliation}
                  onChange={handleChange}
                />
              </Field>

              <Field>
                <FieldLabel>Registration Code</FieldLabel>
                <Input
                  name="registrationCode"
                  placeholder="Institution registration code"
                  value={formData.registrationCode}
                  onChange={handleChange}
                />
              </Field>
            </div>

            <div className="mt-4">
              <Field>
                <FieldLabel>Bio / Description</FieldLabel>
                <Textarea
                  name="bio"
                  placeholder="Brief description of the institution"
                  rows={3}
                  value={formData.bio}
                  onChange={handleChange}
                />
              </Field>
            </div>
          </div>

          {/* ========== CONTACT DETAILS ========== */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Email</FieldLabel>
                <Input
                  type="email"
                  name="email"
                  placeholder="institution@example.com"
                  value={formData.email}
                  onChange={handleChange}
                />
              </Field>

              <Field>
                <FieldLabel>Phone</FieldLabel>
                <Input
                  type="tel"
                  name="phone"
                  placeholder="+91 1234567890"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </Field>

              <Field>
                <FieldLabel>Website</FieldLabel>
                <Input
                  type="url"
                  name="website"
                  placeholder="https://example.com"
                  value={formData.website}
                  onChange={handleChange}
                />
              </Field>
            </div>
          </div>

          {/* ========== ADDRESS ========== */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Address</h3>
            <div className="space-y-4">
              <Field>
                <FieldLabel>Address</FieldLabel>
                <Input
                  name="address"
                  placeholder="Street address"
                  value={formData.address}
                  onChange={handleChange}
                />
              </Field>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Field>
                  <FieldLabel>City</FieldLabel>
                  <Input name="city" value={formData.city} onChange={handleChange} />
                </Field>

                <Field>
                  <FieldLabel>State</FieldLabel>
                  <Input name="state" value={formData.state} onChange={handleChange} />
                </Field>

                <Field>
                  <FieldLabel>Postal Code</FieldLabel>
                  <Input
                    name="postalCode"
                    value={formData.postalCode}
                    onChange={handleChange}
                  />
                </Field>

                <Field>
                  <FieldLabel>Country</FieldLabel>
                  <Input
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                  />
                </Field>
              </div>
            </div>
          </div>

          {/* ========== ADMINISTRATIVE INFO ========== */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Administrative Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Principal Name</FieldLabel>
                <Input
                  name="principalName"
                  placeholder="Principal's full name"
                  value={formData.principalName}
                  onChange={handleChange}
                />
              </Field>

              <Field>
                <FieldLabel>Admin Name</FieldLabel>
                <Input
                  name="adminName"
                  placeholder="Administrator's name"
                  value={formData.adminName}
                  onChange={handleChange}
                />
              </Field>

              <Field>
                <FieldLabel>Admin Email</FieldLabel>
                <Input
                  type="email"
                  name="adminEmail"
                  placeholder="admin@example.com"
                  value={formData.adminEmail}
                  onChange={handleChange}
                />
              </Field>

              <Field>
                <FieldLabel>Admin Phone</FieldLabel>
                <Input
                  type="tel"
                  name="adminPhone"
                  placeholder="+91 1234567890"
                  value={formData.adminPhone}
                  onChange={handleChange}
                />
              </Field>
            </div>
          </div>

          {/* ========== CONFIGURATION ========== */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Configuration</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field>
                <FieldLabel>Academic Year</FieldLabel>
                <Input
                  name="academicYear"
                  placeholder="e.g., 2024-2025"
                  value={formData.academicYear}
                  onChange={handleChange}
                />
              </Field>

              <Field>
                <FieldLabel>Timezone</FieldLabel>
                <Input
                  name="timezone"
                  placeholder="e.g., Asia/Kolkata"
                  value={formData.timezone}
                  onChange={handleChange}
                />
              </Field>

              <Field>
                <FieldLabel>Logo URL</FieldLabel>
                <Input
                  type="url"
                  name="logoUrl"
                  placeholder="https://example.com/logo.png"
                  value={formData.logoUrl}
                  onChange={handleChange}
                />
              </Field>
            </div>
          </div>

          {/* ========== ACTION BUTTONS ========== */}
          <div className="flex flex-col-reverse sm:flex-row gap-3 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting}
              className="sm:flex-1"
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting} className="sm:flex-1">
              {isSubmitting
                ? mode === "edit"
                  ? "Updating..."
                  : "Creating..."
                : mode === "edit"
                  ? "Update Institution"
                  : "Create Institution"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
