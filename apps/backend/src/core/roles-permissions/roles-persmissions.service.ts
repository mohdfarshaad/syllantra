import { Injectable } from '@nestjs/common';
import { Role as AppRole } from './roles.enum';
import { Permission } from './permissions.enum';
import { Role as PrismaRole } from '@prisma/client';

@Injectable()
export class RolesPermissionsService {
  private readonly rolePermissions: Record<AppRole, Permission[]> = {
    [AppRole.SuperAdmin]: [
      // Organizations
      Permission.CreateOrganization,
      Permission.UpdateOrganization,
      Permission.DeleteOrganization,
      Permission.ViewOrganization,

      // Users
      Permission.CreateUser,
      Permission.UpdateUser,
      Permission.DeleteUser,
      Permission.ViewUser,
    ],

    [AppRole.OrgAdmin]: [
      // Class Divisions
      Permission.CreateClassDivision,
      Permission.UpdateClassDivision,
      Permission.DeleteClassDivision,
      Permission.ViewClassDivision,

      // Teachers
      Permission.CreateSubject,
      Permission.UpdateSubject,
      Permission.DeleteSubject,
      Permission.ViewSubject,

      // Students
      Permission.CreateStudent,
      Permission.UpdateStudent,
      Permission.DeleteStudent,
      Permission.ViewStudent,

      // Teachers
      Permission.CreateTeacher,
      Permission.UpdateTeacher,
      Permission.DeleteTeacher,
      Permission.ViewTeacher,

      // Attendance
      Permission.CreateAttendance,
      Permission.UpdateAttendance,
      Permission.DeleteAttendance,
      Permission.ViewAttendance,

      // Reports
      Permission.ViewReports,

      // Users
      Permission.CreateUser,
      Permission.UpdateUser,
      Permission.DeleteUser,
      Permission.ViewUser,
    ],

    [AppRole.Teacher]: [
      Permission.CreateAttendance,
      Permission.UpdateAttendance,
      Permission.ViewAttendance,
      Permission.ViewReports,
      Permission.ViewStudent,
      Permission.ViewClassDivision,
    ],

    [AppRole.Student]: [Permission.ViewAttendance, Permission.ViewReports],

    [AppRole.Parent]: [Permission.ViewAttendance, Permission.ViewReports],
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
