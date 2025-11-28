import DashboardLayout from "../layout";
import { UserRole } from "@/lib/types/user.type";

function SuperAdminDashbaord() {
  const role: UserRole = UserRole.SUPER_ADMIN;
  return (
    <DashboardLayout role={role}>
      <div>SuperAdminDashbaord</div>
    </DashboardLayout>
  );
}

export default SuperAdminDashbaord;
