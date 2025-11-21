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
import { Role, User } from '@prisma/client';
import { PrismaService } from '@/core/prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import {
  CloudinaryService,
  UploadFolder,
} from '@/core/cloudinary/cloudinary.service';
import { ChangePasswordDto } from './dto/change-password.dto';

interface CloudinaryUploadResponse {
  secure_url: string;
  public_id: string;
}

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cloudinaryService: CloudinaryService,
  ) {}

  async createUser(
    createUserDto: CreateUserDto,
    avatar?: Express.Multer.File,
    orgId?: string,
    currentUser?: User,
  ): Promise<User> {
    if (currentUser?.role === 'SUPER_ADMIN') {
      if (createUserDto.role !== 'ORG_ADMIN') {
        throw new ForbiddenException('Super Admin can only create Org Admins');
      }
    }

    if (currentUser?.role === 'ORG_ADMIN') {
      if (createUserDto.role !== 'TEACHER') {
        throw new ForbiddenException('Super Admin can only create Org Admins');
      }
      orgId = currentUser.organizationId || undefined;
    }
    const existingUser = (await this.prisma.user.findUnique({
      where: { email: createUserDto.email },
    })) as User;

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    let avatarUrl: string | null = null;

    if (avatar) {
      const fileUpload = (await this.cloudinaryService.uploadFile(
        avatar,
        UploadFolder.AVATARS,
      )) as CloudinaryUploadResponse;

      avatarUrl = fileUpload.secure_url;
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 12);

    return this.prisma.user.create({
      data: {
        fullName: createUserDto.fullName,
        username: createUserDto.username,
        email: createUserDto.email,
        avatarUrl: avatarUrl,
        role: createUserDto.role,
        passwordHash: hashedPassword,
        isActive: true,
        lastLoginAt: createUserDto.lastLoginAt,
        organizationId: orgId,
      },
    });
  }

  async findAllUsers(page = 1, limit = 10, currentUser: User, userRole?: Role) {
    const skip = (page - 1) * limit;

    if (currentUser.role === 'SUPER_ADMIN') {
      if (userRole !== 'ORG_ADMIN') {
        throw new ForbiddenException('Super admin can only view Org Admins');
      }
    }

    if (currentUser.role === 'ORG_ADMIN') {
      if (userRole !== 'TEACHER') {
        throw new ForbiddenException('Org admin can only view Teachers');
      }
    }

    const [users, total] = await Promise.all([
      this.prisma.user.findMany({
        where: { role: userRole, organizationId: currentUser.organizationId },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.user.count(),
    ]);

    return {
      users,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findByEmail(email: string): Promise<User> {
    const user = await this.prisma.user.findUnique({
      where: { email, isActive: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findById(id: string): Promise<User | null> {
    return await this.prisma.user.findUnique({ where: { id } });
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
      })
      .catch(() => null);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return { message: 'Refresh token saved successfully' };
  }

  async updateOrganizationalId(userId: string, organizationId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user || !user.refreshToken) {
      return new UnauthorizedException('User not found');
    }

    return await this.prisma.user.update({
      where: { id: userId },
      data: {
        organizationId: organizationId,
      },
    });
  }

  async validateRefreshToken(userId: string, refreshToken: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user || !user.refreshToken) {
      return new UnauthorizedException('User not found');
    }

    const isValid = await bcrypt.compare(refreshToken, user.refreshToken);
    return isValid ? user : null;
  }

  async updateUser(
    userId: string,
    updateUserDto: UpdateUserDto,
    avatar?: Express.Multer.File,
    currentUser?: User,
  ) {
    const orgId = currentUser?.organizationId;
    const user = await this.prisma.user.findUnique({
      where: { id: userId, organizationId: orgId },
    });

    if (!user) {
      return new UnauthorizedException('User not found');
    }

    if (currentUser?.role === 'SUPER_ADMIN') {
      if (user.role !== 'ORG_ADMIN') {
        throw new ForbiddenException('Super admin can only update Org Admins');
      }
    }

    if (currentUser?.role === 'ORG_ADMIN') {
      if (user.role !== 'TEACHER') {
        throw new ForbiddenException('Org admin can only update Teachers');
      }
    }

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
      data: { ...updateUserDto, avatarUrl: avatarUrl },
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

    const saltRoundes = 12;
    const hashedNewPassword = await bcrypt.hash(
      changePasswordDto.newPassword,
      saltRoundes,
    );

    await this.prisma.user.update({
      where: { id },
      data: { passwordHash: hashedNewPassword },
    });

    return { message: 'Password change successfully' };
  }

  async clearRefreshToken(id: string, refreshToken: null) {
    return await this.prisma.user.update({
      where: { id },
      data: {
        refreshToken: refreshToken,
      },
    });
  }

  async deactivateAccount(userId: string, refreshToken?: null) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { isActive: false, refreshToken: refreshToken },
    });

    return { message: 'Your deactivated sucessfully' };
  }

  async delete(userId: string) {
    await this.prisma.user.delete({ where: { id: userId } });

    return { message: 'User deleted successfully' };
  }
}
