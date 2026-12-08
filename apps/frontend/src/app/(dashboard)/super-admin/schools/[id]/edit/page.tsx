"use client";

import { OrganizationForm } from "@/components/organization-form";
import { Loading } from "@/components/loading";
import {
  getOrganizationAction,
  updateOrganizationAction,
} from "@/lib/actions/organizations";
import type {
  CreateOrganizationInput,
  Organization,
} from "@/lib/types/organization.type";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

function EditSchoolPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [organization, setOrganization] = useState<Organization | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const handleSubmit = async (data: CreateOrganizationInput) => {
    if (!id) return;

    setIsSubmitting(true);
    setError(null);

    const result = await updateOrganizationAction(id, data);

    setIsSubmitting(false);

    if (!result.ok) {
      setError(result.error.message);
      toast.error(result.error.message);
      return;
    }

    toast.success("Institution updated");
    router.push(`/super-admin/schools/${id}`);
  };

  const handleCancel = () => {
    router.push(`/super-admin/schools/${id}`);
  };

  if (loading && !organization) {
    return <Loading title="Loading institution details" />;
  }

  if (!organization) {
    return (
      <div className="max-w-xl space-y-4">
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error ?? "This institution could not be loaded."}
        </div>
        <button
          type="button"
          onClick={handleCancel}
          className="text-xs font-semibold text-indigo-600 underline"
        >
          Back to institutions
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 dark:border-red-900/60 dark:bg-red-950/30 dark:text-red-300">
          {error}
        </div>
      )}
      <OrganizationForm
        organization={organization}
        mode="edit"
        onSubmit={handleSubmit}
        isSubmitting={isSubmitting}
        onCancel={handleCancel}
      />
    </div>
  );
}

export default EditSchoolPage;
