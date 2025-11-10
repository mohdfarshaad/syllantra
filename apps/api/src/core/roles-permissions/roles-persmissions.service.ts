import { Injectable } from '@nestjs/common';
import { Role as AppRole } from './roles.enum';
import { Permission } from './permissions.enum';
import { Role as PrismaRole } from '@prisma/client';

@Injectable()
export class RolesPermissionsService {
  private readonly rolePermissions: Record<AppRole, Permission[]> = {
    [AppRole.SuperAdmin]: [
      Permission.CreateOrganization,
      Permission.ManageOrganization,
      Permission.ManageUsers,
      Permission.ManageOrgUnits,
      Permission.ViewReports,
    ],
    [AppRole.OrgAdmin]: [
      Permission.ManageOrgUnits,
      Permission.ManageUsers,
      Permission.ViewReports,
    ],
    [AppRole.Teacher]: [Permission.ManageAttendance, Permission.ViewReports],
    [AppRole.Student]: [Permission.ViewReports],
    [AppRole.Parent]: [Permission.ViewReports],
  };

  getPermissionsForRole(role: AppRole): Permission[] {
    return this.rolePermissions[role] || [];
  }

  hasPermission(role: AppRole, permission: Permission): boolean {
    return this.getPermissionsForRole(role).includes(permission);
  }

  getPermissionsForPrismaRole(prismaRole: PrismaRole): Permission[] {
    switch (prismaRole) {
      case 'SUPER_ADMIN':
        return this.getPermissionsForRole(AppRole.SuperAdmin);
      case 'ORG_ADMIN':
        return this.getPermissionsForRole(AppRole.OrgAdmin);
      case 'TEACHER':
        return this.getPermissionsForRole(AppRole.Teacher);
    }
  }
}
