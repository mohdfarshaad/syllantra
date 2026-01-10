"use client";

import { OrganizationForm } from "@/components/organization-form";
import { useOrganization } from "@/hooks/use-organization";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function CreateSchoolPage() {
  const router = useRouter();
  const { createOrganization } = useOrganization();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: Record<string, unknown>) => {
    setIsSubmitting(true);
    try {
      const response = await createOrganization(data);

      if (response) {
        toast.success("School created successfully!");
        setTimeout(() => {
          router.push("/super-admin/schools");
        }, 1500);
      } else {
        toast.error("Failed to create school. Please try again.");
      }
    } catch (err) {
      console.error("Create error:", err);
      toast.error(
        err instanceof Error ? err.message : "Failed to create school"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push("/super-admin/schools");
  };

  return (
    <OrganizationForm
      mode="create"
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      onCancel={handleCancel}
    />
  );
}
