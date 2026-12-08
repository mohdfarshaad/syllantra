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

      // Platform-wide read access
      Permission.ViewTeacher,
      Permission.ViewStudent,
      Permission.ViewClassDivision,
      Permission.ViewSubject,
      Permission.ViewTimetable,
      Permission.ViewAttendance,
      Permission.ViewReports,
    ],

    [AppRole.OrgAdmin]: [
      // Organization (own tenant only; scoped by controller)
      Permission.ViewOrganization,
      Permission.UpdateOrganization,

      // Class Divisions
      Permission.CreateClassDivision,
      Permission.UpdateClassDivision,
      Permission.DeleteClassDivision,
      Permission.ViewClassDivision,

      // Subjects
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

      // Timetable
      Permission.CreateTimetable,
      Permission.UpdateTimetable,
      Permission.DeleteTimetable,
      Permission.ViewTimetable,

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
      Permission.ViewOrganization,
      Permission.CreateAttendance,
      Permission.UpdateAttendance,
      Permission.ViewAttendance,
      Permission.ViewStudent,
      Permission.ViewClassDivision,
      Permission.ViewSubject,
      Permission.ViewTimetable,
    ],

    [AppRole.Student]: [Permission.ViewAttendance, Permission.ViewTimetable],
    [AppRole.Parent]: [Permission.ViewAttendance, Permission.ViewReports],
  };

  getPermissionsForRole(role: AppRole): Permission[] {
    return this.rolePermissions[role] ?? [];
  }

  hasPermission(role: AppRole, permission: Permission): boolean {
    return this.getPermissionsForRole(role).includes(permission);
  }

  getPermissionsForPrismaRole(prismaRole: PrismaRole): Permission[] {
    switch (prismaRole) {
      case PrismaRole.SUPER_ADMIN:
        return this.getPermissionsForRole(AppRole.SuperAdmin);
      case PrismaRole.ORG_ADMIN:
        return this.getPermissionsForRole(AppRole.OrgAdmin);
      case PrismaRole.TEACHER:
        return this.getPermissionsForRole(AppRole.Teacher);
      default:
        return [];
    }
  }
}
