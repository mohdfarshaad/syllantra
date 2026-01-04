"use client";

import { Button } from "@/components/ui/button";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Organization, OrgType } from "@/lib/types/organization.type";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { toast } from "sonner";

interface OrganizationFormProps {
  organization?: Organization | null;
  mode: "create" | "edit";
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
  isSubmitting: boolean;
  onCancel?: () => void;
}

export function OrganizationForm({
  organization,
  mode,
  onSubmit,
  isSubmitting,
  onCancel,
}: OrganizationFormProps) {
  const router = useRouter();
  const [formData, setFormData] = useState<Record<string, string>>({
    title: organization?.title || "",
    type: organization?.type || OrgType.SCHOOL,
    affiliation: organization?.affiliation || "",
    registrationCode: organization?.registrationCode || "",
    bio: organization?.bio || "",
    email: organization?.email || "",
    phone: organization?.phone || "",
    website: organization?.website || "",
    address: organization?.address || "",
    city: organization?.city || "",
    state: organization?.state || "",
    postalCode: organization?.postalCode || "",
    country: organization?.country || "",
    principalName: organization?.principalName || "",
    adminName: organization?.adminName || "",
    adminEmail: organization?.adminEmail || "",
    adminPhone: organization?.adminPhone || "",
    academicYear: organization?.academicYear || "",
    timezone: organization?.timezone || "Asia/Kolkata",
    logoUrl: organization?.logoUrl || "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validate required fields
    if (!formData.title.trim()) {
      toast.error("School name is required");
      return;
    }

    // Prepare data - remove empty strings
    const submitData: Record<string, unknown> = {};
    Object.entries(formData).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        submitData[key] = value;
      }
    });

    await onSubmit(submitData);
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
            {mode === "edit" ? "Edit School" : "Create New School"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {mode === "edit"
              ? "Update school information"
              : "Fill in all school details"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* ========== BASIC INFORMATION ========== */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Field>
                <FieldLabel>School Name *</FieldLabel>
                <Input
                  name="title"
                  placeholder="Enter school name"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </Field>

              <Field>
                <FieldLabel>School Type</FieldLabel>
                <Input
                  name="type"
                  placeholder="SCHOOL"
                  value={formData.type}
                  onChange={handleChange}
                />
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
                  placeholder="School registration code"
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
                  placeholder="Brief description of the school"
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
                  placeholder="school@example.com"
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
                  <Input
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                  />
                </Field>

                <Field>
                  <FieldLabel>State</FieldLabel>
                  <Input
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                  />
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
            <h3 className="text-lg font-semibold mb-4">
              Administrative Information
            </h3>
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
              {isSubmitting ? (
                <>
                  <span className="animate-spin mr-2">⏳</span>
                  {mode === "edit" ? "Updating..." : "Creating..."}
                </>
              ) : mode === "edit" ? (
                "Update School"
              ) : (
                "Create School"
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
