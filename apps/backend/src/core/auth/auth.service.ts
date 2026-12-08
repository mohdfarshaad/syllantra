import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  HttpException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { TokenPayload } from './strategies/jwt.strategy';
import { LoginUserDto } from './dto/login-user.dto';
import * as bcrypt from 'bcrypt';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { UsersService } from '@/core/users/users.service';
import { OrganizationStatus, Role, User } from '@prisma/client';
import { ChangePasswordDto } from '../users/dto/change-password.dto';
import { PrismaService } from '@/core/prisma/prisma.service';
import { OnboardTenantDto } from './dto/onboard-tenant.dto';
import { RegisterUserDto } from './dto/register-user.dto';
import { BRAND } from '@/shared/config/brand';

export interface AuthUser {
  id: string;
  fullName: string;
  username: string;
  email: string;
  role: Role;
  avatarUrl: string | null;
  isActive: boolean;
  lastLoginAt: Date | null;
  organizationId: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthResponse {
  user: AuthUser;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  toAuthUser(user: User): AuthUser {
    return {
      id: user.id,
      fullName: user.fullName,
      username: user.username,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      organizationId: user.organizationId,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async register(registerDto: RegisterUserDto): Promise<AuthResponse> {
    if (registerDto.role === Role.SUPER_ADMIN) {
      throw new ForbiddenException(
        'Super administrator accounts cannot be created through public registration',
      );
    }

    if (registerDto.role === Role.ORG_ADMIN) {
      throw new ForbiddenException(
        'Institution administrators must be created through tenant onboarding',
      );
    }

    try {
      const user: User = await this.usersService.createUser(registerDto);
      const tokens = await this.generateTokens({
        username: user.username,
        sub: user.id,
        email: user.email,
        role: user.role,
      });

      await this.usersService.saveToken(user.id, tokens.refreshToken);

      return {
        user: this.toAuthUser(user),
        tokens,
      };
    } catch (error) {
      if (error instanceof PrismaClientKnownRequestError) {
        throw new ConflictException('Unable to register this account');
      }

      if (error instanceof HttpException) {
        throw error;
      }
      throw new BadRequestException('Registration failed');
    }
  }

  async onboard(dto: OnboardTenantDto): Promise<{
    organizationId: string;
    organizationName: string;
    status: OrganizationStatus;
    adminEmail: string;
    message: string;
  }> {
    const existingEmail = await this.prisma.user.findUnique({
      where: { email: dto.adminEmail },
    });
    if (existingEmail) {
      throw new ConflictException('A user with this email already exists');
    }

    const existingUsername = await this.prisma.user.findUnique({
      where: { username: dto.adminUsername },
    });
    if (existingUsername) {
      throw new ConflictException('A user with this username already exists');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const result = await this.prisma.$transaction(async (tx) => {
      const organization = await tx.organization.create({
        data: {
          title: dto.organizationName,
          type: dto.type,
          affiliation: dto.affiliation,
          registrationCode: dto.registrationCode,
          email: dto.organizationEmail,
          phone: dto.phone,
          website: dto.website,
          address: dto.address,
          city: dto.city,
          state: dto.state,
          postalCode: dto.postalCode,
          country: dto.country,
          academicYear: dto.academicYear,
          timezone: dto.timezone,
          status: OrganizationStatus.PENDING,
        },
      });

      const user = await tx.user.create({
        data: {
          fullName: dto.adminName,
          username: dto.adminUsername,
          email: dto.adminEmail,
          passwordHash,
          role: Role.ORG_ADMIN,
          isActive: true,
          organizationId: organization.id,
        },
      });

      if (dto.initialClasses && dto.initialClasses.length > 0) {
        for (const classStr of dto.initialClasses) {
          const parts = classStr.split(' - ');
          const gradeLevel = parts[0]?.trim() ?? classStr;
          const divisionName = parts[1]?.trim() ?? 'A';
          await tx.classDivision.create({
            data: {
              gradeLevel,
              divisionName,
              fullName: classStr,
              organizationId: organization.id,
            },
          });
        }
      }

      return { organization, user };
    });

    return {
      organizationId: result.organization.id,
      organizationName: result.organization.title,
      status: result.organization.status,
      adminEmail: result.user.email,
      message:
        'Institution registration received. A platform administrator must approve it before sign-in is enabled.',
    };
  }

  async login(loginDto: LoginUserDto): Promise<AuthResponse> {
    const user = await this.usersService.findByEmail(loginDto.email);

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is deactivated');
    }

    const isPasswordValid = await bcrypt.compare(
      loginDto.password,
      user.passwordHash,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    await this.assertOrganizationApproved(user.organizationId);

    const tokens = await this.generateTokens({
      sub: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
    });

    await this.usersService.saveToken(user.id, tokens.refreshToken);

    const updatedUser = await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    return {
      user: this.toAuthUser(updatedUser),
      tokens,
    };
  }

  async getProfile(userId: string): Promise<AuthUser> {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    return this.toAuthUser(user);
  }

  async logout(userId: string): Promise<{ message: string }> {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    await this.usersService.clearRefreshToken(userId, null);

    return { message: 'Logged out successfully' };
  }

  /**
   * Institution accounts can only sign in once the platform administrator has
   * approved the tenant. Super administrators have no organization and are
   * therefore unaffected.
   */
  private async assertOrganizationApproved(organizationId: string | null) {
    if (!organizationId) return;

    const organization = await this.prisma.organization.findUnique({
      where: { id: organizationId },
      select: { title: true, status: true },
    });

    if (!organization || organization.status === OrganizationStatus.APPROVED) {
      return;
    }

    if (organization.status === OrganizationStatus.PENDING) {
      throw new ForbiddenException(
        `${organization.title} is awaiting platform approval. You can sign in once a Syllantra platform administrator approves the institution.`,
      );
    }

    throw new ForbiddenException(
      `${organization.title} was not approved for ${BRAND.name}. Contact platform support if you believe this is a mistake.`,
    );
  }

  private async generateTokens(
    payload: TokenPayload,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const refreshTokenPayload = {
      sub: payload.sub,
      email: payload.email,
    };
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret:
          this.configService.get<string>('JWT_ACCESS_SECRET') ||
          this.configService.get<string>('JWT_SECRET') ||
          'defaultsecretkey',
        expiresIn: this.configService.get('JWT_EXPIRES_IN') || '15m',
      }),
      this.jwtService.signAsync(refreshTokenPayload, {
        secret:
          this.configService.get<string>('JWT_REFRESH_SECRET') ||
          'defaultRefreshSecret',
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN') || '7d',
      }),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  async refreshTokens(refreshToken: string): Promise<{
    accessToken: string;
    refreshToken: string;
    user: AuthUser;
  }> {
    try {
      const payload: TokenPayload = this.jwtService.verify(refreshToken, {
        secret:
          this.configService.get<string>('JWT_REFRESH_SECRET') ||
          'defaultRefreshSecret',
      });

      const user = await this.usersService.findById(payload.sub);

      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      await this.assertOrganizationApproved(user.organizationId);

      const tokenMatches =
        user.refreshToken !== null &&
        (await bcrypt.compare(refreshToken, user.refreshToken));

      if (!tokenMatches) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      const tokens = await this.generateTokens({
        sub: user.id,
        email: user.email,
        role: user.role,
        username: user.username,
      });

      await this.usersService.saveToken(user.id, tokens.refreshToken);

      return {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        user: this.toAuthUser(user),
      };
    } catch (error) {
      if (
        error instanceof UnauthorizedException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async validateSession(accessToken: string) {
    try {
      const payload: TokenPayload = this.jwtService.verify(accessToken, {
        secret:
          this.configService.get<string>('JWT_ACCESS_SECRET') ||
          this.configService.get<string>('JWT_SECRET') ||
          'defaultsecretkey',
      });

      const user = await this.usersService.findById(payload.sub);

      if (!user) {
        throw new UnauthorizedException('Invalid session');
      }

      return {
        valid: true,
        user: this.toAuthUser(user),
      };
    } catch {
      throw new UnauthorizedException('Invalid session');
    }
  }

  async changePassword(
    userId: string,
    changePasswordDto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    return this.usersService.changePassword(userId, changePasswordDto);
  }
}
