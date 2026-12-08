import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { Prisma, Role, User } from '@prisma/client';
import { PrismaService } from '@/core/prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  CloudinaryService,
  UploadFolder,
} from '@/core/cloudinary/cloudinary.service';
import { ChangePasswordDto } from './dto/change-password.dto';
import { CloudinaryUploadResponse } from '@/shared/interfaces/cloudinary-upload-reponse';

const BCRYPT_ROUNDS = 12;

/** Fields that are safe to return to clients (never password/token data). */
export const SAFE_USER_SELECT = {
  id: true,
  fullName: true,
  username: true,
  email: true,
  role: true,
  avatarUrl: true,
  isActive: true,
  lastLoginAt: true,
  organizationId: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export type SafeUser = Prisma.UserGetPayload<{ select: typeof SAFE_USER_SELECT }>;

export interface UserScope {
  id?: string;
  role: Role;
  organizationId: string | null;
}

export interface FindUsersOptions {
  role?: Role;
  organizationId?: string | null;
  search?: string;
}

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  private assertOrganizationId(organizationId?: string | null): string {
    if (!organizationId) {
      throw new BadRequestException(
        'An organization is required for this account',
      );
    }
    return organizationId;
  }

  private async assertOrganizationExists(organizationId: string) {
    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      select: { id: true },
    });

    if (!organization) {
      throw new BadRequestException('Organization does not exist');
    }
  }

  private async assertContactIsUnique(email: string, username: string) {
    const [emailOwner, usernameOwner] = await Promise.all([
      this.prisma.user.findUnique({ where: { email }, select: { id: true } }),
      this.prisma.user.findUnique({
        where: { username },
        select: { id: true },
      }),
    ]);

    if (emailOwner) {
      throw new ConflictException('A user with this email already exists');
    }

    if (usernameOwner) {
      throw new ConflictException('This username is already taken');
    }
  }

  /**
   * Resolves the organization id an acting user is allowed to write into.
   * Organization admins can only ever act inside their own organisation.
   */
  private resolveTargetOrganizationId(
    actor: UserScope | undefined,
    requestedOrganizationId?: string | null,
  ): string | null {
    if (!actor) {
      return null;
    }

    if (actor.role === Role.ORG_ADMIN) {
      return this.assertOrganizationId(actor.organizationId);
    }

    return requestedOrganizationId ?? null;
  }

  async createUser(
    createUserDto: CreateUserDto,
    currentUser?: UserScope,
  ): Promise<User> {
    const role = createUserDto.role ?? Role.TEACHER;

    if (role === Role.SUPER_ADMIN) {
      throw new ForbiddenException(
        'Super administrator accounts cannot be created through this endpoint',
      );
    }

    if (currentUser?.role === Role.ORG_ADMIN && role !== Role.TEACHER) {
      throw new ForbiddenException(
        'Organization admins can only create teacher accounts',
      );
    }

    const requestedOrgId =
      createUserDto.organizationId ?? createUserDto.orgId ?? null;
    const organizationId = this.resolveTargetOrganizationId(
      currentUser,
      requestedOrgId,
    );

    if (role !== Role.TEACHER) {
      this.assertOrganizationId(organizationId);
    }

    if (organizationId) {
      await this.assertOrganizationExists(organizationId);
    }

    if (createUserDto.password && createUserDto.password.length < 8) {
      throw new BadRequestException(
        'Password must be at least 8 characters long',
      );
    }

    await this.assertContactIsUnique(
      createUserDto.email,
      createUserDto.username,
    );

    const passwordHash = await bcrypt.hash(
      createUserDto.password ?? createUserDto.username,
      BCRYPT_ROUNDS,
    );

    return this.prisma.user.create({
      data: {
        fullName: createUserDto.fullName,
        username: createUserDto.username,
        email: createUserDto.email,
        role,
        isActive: true,
        passwordHash,
        organizationId,
      },
    });
  }

  async uploadAvatar(
    userId: string,
    avatar?: Express.Multer.File,
    currentUser?: UserScope,
  ) {
    await this.findManagedUser(userId, currentUser);

    let avatarUrl: string | null = null;

    if (avatar) {
      const fileUpload = (await this.cloudinaryService.uploadFile(
        avatar,
        UploadFolder.AVATARS,
      )) as CloudinaryUploadResponse;

      avatarUrl = fileUpload.secure_url;
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { avatarUrl },
      select: SAFE_USER_SELECT,
    });
  }

  async findAllUsers(
    page = 1,
    limit = 10,
    options: FindUsersOptions = {},
  ): Promise<{
    users: SafeUser[];
    pagination: {
      total: number;
      page: number;
      limit: number;
      totalPages: number;
    };
  }> {
    const safePage = Number.isFinite(page) && page > 0 ? Math.floor(page) : 1;
    const safeLimit =
      Number.isFinite(limit) && limit > 0 ? Math.min(Math.floor(limit), 100) : 10;
    const skip = (safePage - 1) * safeLimit;

    const where: Prisma.UserWhereInput = {};

    if (options.role) {
      where.role = options.role;
    }

    if (options.organizationId) {
      where.organizationId = options.organizationId;
    }

    if (options.search) {
      const search = options.search.trim();
      if (search) {
        where.OR = [
          { fullName: { contains: search, mode: 'insensitive' } },
          { username: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ];
      }
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        skip,
        take: safeLimit,
        orderBy: { createdAt: 'desc' },
        select: SAFE_USER_SELECT,
      }),
      this.prisma.user.count({ where }),
    ]);

    return {
      users,
      pagination: {
        total,
        page: safePage,
        limit: safeLimit,
        totalPages: Math.ceil(total / safeLimit),
      },
    };
  }

  /**
   * Raw lookup including credential fields. Only for internal auth flows.
   */
  async findByEmail(email: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { email } });
  }

  /**
   * Raw lookup including credential fields. Only for internal auth flows.
   */
  async findById(id: string): Promise<User | null> {
    return this.prisma.user.findUnique({ where: { id } });
  }

  async findPublicById(id: string): Promise<SafeUser | null> {
    return this.prisma.user.findUnique({
      where: { id },
      select: SAFE_USER_SELECT,
    });
  }

  async saveToken(userId: string, refreshToken: string) {
    const hashedToken = await bcrypt.hash(refreshToken, 10);

    const user = await this.prisma.user
      .update({
        where: { id: userId },
        data: {
          refreshToken: hashedToken,
          updatedAt: new Date(),
        },
        select: { id: true },
      })
      .catch(() => null);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return { message: 'Refresh token saved successfully' };
  }

  async validateRefreshToken(userId: string, refreshToken: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.refreshToken) {
      return null;
    }

    const isValid = await bcrypt.compare(refreshToken, user.refreshToken);
    return isValid ? user : null;
  }

  /**
   * Ensures the acting user may manage the target account and that it lives
   * inside the same organisation when the actor is an organisation admin.
   */
  private async findManagedUser(
    userId: string,
    currentUser?: UserScope,
  ): Promise<User> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!currentUser) {
      return user;
    }

    if (currentUser.role === Role.ORG_ADMIN) {
      const sameOrganization =
        user.organizationId !== null &&
        user.organizationId === currentUser.organizationId;

      if (!sameOrganization) {
        throw new NotFoundException('User not found');
      }

      if (user.role !== Role.TEACHER) {
        throw new ForbiddenException(
          'Organization admins can only manage teacher accounts',
        );
      }
    }

    if (currentUser.role === Role.SUPER_ADMIN && user.role === Role.SUPER_ADMIN) {
      if (user.id !== currentUser.id) {
        throw new ForbiddenException(
          'Super administrator accounts cannot manage each other',
        );
      }
    }

    return user;
  }

  async updateUser(
    userId: string,
    updateUserDto: UpdateUserDto,
    currentUser?: UserScope,
  ): Promise<SafeUser> {
    const user = await this.findManagedUser(userId, currentUser);

    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const emailOwner = await this.prisma.user.findUnique({
        where: { email: updateUserDto.email },
        select: { id: true },
      });

      if (emailOwner && emailOwner.id !== userId) {
        throw new ConflictException('A user with this email already exists');
      }
    }

    if (updateUserDto.username && updateUserDto.username !== user.username) {
      const usernameOwner = await this.prisma.user.findUnique({
        where: { username: updateUserDto.username },
        select: { id: true },
      });

      if (usernameOwner && usernameOwner.id !== userId) {
        throw new ConflictException('This username is already taken');
      }
    }

    const data: Prisma.UserUpdateInput = {};

    if (updateUserDto.fullName !== undefined) {
      data.fullName = updateUserDto.fullName;
    }
    if (updateUserDto.username !== undefined) {
      data.username = updateUserDto.username;
    }
    if (updateUserDto.email !== undefined) {
      data.email = updateUserDto.email;
    }
    if (updateUserDto.avatarUrl !== undefined) {
      data.avatarUrl = updateUserDto.avatarUrl;
    }
    if (updateUserDto.isActive !== undefined) {
      data.isActive = updateUserDto.isActive;
    }

    return this.prisma.user.update({
      where: { id: userId },
      data,
      select: SAFE_USER_SELECT,
    });
  }

  async changePassword(
    id: string,
    changePasswordDto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    const user = await this.prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (changePasswordDto.currentPassword) {
      const isCurrentPasswordValid = await bcrypt.compare(
        changePasswordDto.currentPassword,
        user.passwordHash,
      );

      if (!isCurrentPasswordValid) {
        throw new BadRequestException('Current password is incorrect');
      }
    }

    const hashedNewPassword = await bcrypt.hash(
      changePasswordDto.newPassword,
      BCRYPT_ROUNDS,
    );

    await this.prisma.user.update({
      where: { id },
      data: { passwordHash: hashedNewPassword },
    });

    return { message: 'Password changed successfully' };
  }

  async clearRefreshToken(id: string, refreshToken: null) {
    return this.prisma.user.update({
      where: { id },
      data: {
        refreshToken: refreshToken,
      },
      select: { id: true },
    });
  }

  async deactivateAccount(userId: string, currentUser?: UserScope) {
    const user = await this.findManagedUser(userId, currentUser);

    if (currentUser?.id === user.id) {
      throw new ForbiddenException('You cannot deactivate your own account');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { isActive: false, refreshToken: null },
      select: { id: true },
    });

    return { message: 'User deactivated successfully' };
  }

  async activateAccount(userId: string, currentUser?: UserScope) {
    const user = await this.findManagedUser(userId, currentUser);

    await this.prisma.user.update({
      where: { id: user.id },
      data: { isActive: true },
      select: { id: true },
    });

    return { message: 'User activated successfully' };
  }

  async delete(userId: string, currentUser?: UserScope) {
    const user = await this.findManagedUser(userId, currentUser);

    if (currentUser?.id === user.id) {
      throw new ForbiddenException('You cannot delete your own account');
    }

    await this.prisma.user.delete({ where: { id: userId } });

    return { message: 'User deleted successfully' };
  }
}
