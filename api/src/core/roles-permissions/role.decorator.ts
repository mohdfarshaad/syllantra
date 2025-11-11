import { SetMetadata } from '@nestjs/common';
import { Role } from './roles.enum';
export const ROLES_KEY = 'roles';

export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

export const SuperAdminOnly = () => Roles(Role.SuperAdmin);
export const OrgAdminOnly = () => Roles(Role.OrgAdmin);
export const TeacherOnly = () => Roles(Role.Teacher);
export const StudentOnly = () => Roles(Role.Student);
export const ParentOnly = () => Roles(Role.Parent);

export const AdminsOnly = () => Roles(Role.SuperAdmin, Role.OrgAdmin);
export const OrgUsersOnly = () => Roles(Role.OrgAdmin, Role.Teacher);
