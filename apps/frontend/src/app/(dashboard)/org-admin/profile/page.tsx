"use client";

import { useOrgData } from "@/app/providers/OrgDataProvider";
import { AccountProfile } from "@/components/account-profile";

export default function ProfilePage() {
  const { organization } = useOrgData();

  return (
    <AccountProfile
      organizationLabel={organization?.title ?? "Your institution"}
    />
  );
}
