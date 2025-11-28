import DashboardLayout from "../layout";
import { UserRole } from "@/lib/types/user.type";

function OrgAdminDashbaord() {
  const role: UserRole = UserRole.ORG_ADMIN;
  return (
    <DashboardLayout role={role}>
      <div>OrgAdminDashbaord</div>
    </DashboardLayout>
  );
}

export default OrgAdminDashbaord;
