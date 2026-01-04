"use client";

import { OrganizationForm } from "@/components/organization-form";
import { Loading } from "@/components/loading";
import { useOrganization } from "@/hooks/use-organization";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

function EditSchoolPage() {
  const { id } = useParams();
  const router = useRouter();
  const { loading, organization, fetchOrganizationById, updateOrganization } =
    useOrganization();
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchOrganizationById(id as string);
    }
  }, [fetchOrganizationById, id]);

  const handleSubmit = async (data: Record<string, unknown>) => {
    if (!id) return;

    setIsSubmitting(true);
    try {
      const response = await updateOrganization(id as string, data);

      if (response) {
        toast.success("School updated successfully!");
        setTimeout(() => {
          router.push(`/super-admin/schools/${id}`);
        }, 1500);
      } else {
        toast.error("Failed to update school");
      }
    } catch (err) {
      console.error("Update error:", err);
      toast.error(
        err instanceof Error ? err.message : "Failed to update school"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.push(`/super-admin/schools/${id}`);
  };

  if (loading) return <Loading title="Loading School Details" />;

  return (
    <OrganizationForm
      organization={organization}
      mode="edit"
      onSubmit={handleSubmit}
      isSubmitting={isSubmitting}
      onCancel={handleCancel}
    />
  );
}

export default EditSchoolPage;
