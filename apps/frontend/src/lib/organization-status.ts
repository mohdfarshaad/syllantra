import { OrganizationStatus } from "@/lib/types/organization.type";

export const ORGANIZATION_STATUS_STYLES: Record<OrganizationStatus, string> = {
  [OrganizationStatus.PENDING]:
    "border-amber-300 bg-amber-100 text-amber-800 dark:border-amber-900 dark:bg-amber-950/50 dark:text-amber-300",
  [OrganizationStatus.APPROVED]:
    "border-emerald-300 bg-emerald-100 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300",
  [OrganizationStatus.REJECTED]:
    "border-rose-300 bg-rose-100 text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300",
};

export const ORGANIZATION_STATUS_LABELS: Record<OrganizationStatus, string> = {
  [OrganizationStatus.PENDING]: "Pending review",
  [OrganizationStatus.APPROVED]: "Approved",
  [OrganizationStatus.REJECTED]: "Rejected",
};
