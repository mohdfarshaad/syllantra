"use client";

import { OrganizationForm } from "@/components/organization-form";
import { createOrganizationAction } from "@/lib/actions/organizations";
import type { CreateOrganizationInput } from "@/lib/types/organization.type";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function CreateSchoolPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (data: CreateOrganizationInput) => {
    setIsSubmitting(true);
    setError(null);

    const result = await createOrganizationAction(data);

    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.error.message);
      toast.error(result.error.message);
      return;
    }

    toast.success(`${result.data.title} was created and approved`);
    router.push(`/super-admin/schools/${result.data.id}`);
  };

  const handleCancel = () => {
    router.push("/super-admin/schools");
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}
      <OrganizationForm
        mode="create"
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        onCancel={handleCancel}
      />
    </div>
  );
}
