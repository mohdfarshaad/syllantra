import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  SetMetadata,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Permission } from './permissions.enum';

import { User as PrismaUser } from '@prisma/client';
import { RolesPermissionsService } from './roles-persmissions.service';

interface UserWithPermissions extends PrismaUser {
  permissions: Permission[];
}

export const PERMISSIONS_KEY = 'permissions';
export const RequirePermissions = (...permissions: Permission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private reflector: Reflector,
    private readonly rolesPermissionsService: RolesPermissionsService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<Permission[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!requiredPermissions) return true;

    const request = context
      .switchToHttp()
      .getRequest<{ user?: UserWithPermissions }>();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException('User not found.');
    }

    const userPermissions =
      user.permissions?.length && user.permissions.length > 0
        ? user.permissions
        : this.rolesPermissionsService.getPermissionsForPrismaRole(user.role);

    if (!userPermissions || userPermissions.length === 0) {
      throw new ForbiddenException('User permission missing');
    }

    const hasPermission = requiredPermissions.every((p) =>
      userPermissions?.includes(p),
    );
    if (!hasPermission)
      throw new ForbiddenException('Insufficient permission.');

    return true;
  }
}
