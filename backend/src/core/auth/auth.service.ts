import {
  BadRequestException,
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
import { CreateUserDto } from '@/core/users/dto/create-user.dto';
import { User } from '@prisma/client';
import { ChangePasswordDto } from '../users/dto/change-password.dto';

export interface AuthResponse {
  user: {
    id: string;
    username: string;
    email: string;
    role: string;
  };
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
  ) {}

  async register(createUserDto: CreateUserDto): Promise<AuthResponse> {
    try {
      const user: User = await this.usersService.createUser(createUserDto);

      const userId = user.id;

      const tokens = await this.generateTokens({
        username: user.username,
        sub: userId,
        email: user.email,
        role: user.role,
      });

      await this.usersService.saveToken(userId, tokens.refreshToken);

      return {
        user: {
          id: userId,
          email: user.email,
          username: user.username,
          role: user.role,
        },
        tokens,
      };
    } catch (error) {
      console.log(error);

      if (error instanceof PrismaClientKnownRequestError) {
        throw error;
      }

      if (error instanceof HttpException) {
        throw error;
      }
      throw new BadRequestException('Registration failed');
    }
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

    const userId = user.id;

    const tokens = await this.generateTokens({
      sub: userId,
      username: user.username,
      email: user.email,
      role: user.role,
    });

    await this.usersService.saveToken(userId, tokens.refreshToken);

    return {
      user: {
        id: userId,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      tokens,
    };
  }

  async logout(userId: string): Promise<{ message: string }> {
    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    await this.usersService.clearRefreshToken(userId, null);

    return { message: 'Logged out successfully' };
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
        secret: this.configService.get<string>('JWT_SECRET'),
        expiresIn: this.configService.get('JWT_EXPIRES_IN') || '15m',
      }),
      this.jwtService.signAsync(refreshTokenPayload, {
        secret:
          this.configService.get<string>('JWT_REFRESH_SECRET') ||
          'defaultRefreshSecret',
        expiresIn: this.configService.get('JWT_REFRESH_EXPIRES_IN') || 3600,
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
    user: User;
  }> {
    try {
      const payload: TokenPayload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      const user = await this.usersService.findById(payload.sub);

      if (!user) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      if (!user || !user.isActive) {
        throw new UnauthorizedException('User not found or inactive');
      }

      const tokens = await this.generateTokens({
        sub: user.id,
        email: user.email,
        role: user.role,
        username: user.username,
      });

      return {
        accessToken: tokens.accessToken,
        refreshToken: tokens.refreshToken,
        user: user,
      };
    } catch (error) {
      if (error instanceof Error) {
        console.error('Error occurred', error);
      }
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async validateSession(accessToken: string) {
    try {
      const payload: TokenPayload = this.jwtService.verify(accessToken, {
        secret: this.configService.get<string>('JWT_ACCESS_SECRET'),
      });

      const user = await this.usersService.findById(payload.sub);

      if (!user) {
        throw new UnauthorizedException('Invalid refresh token');
      }

      return {
        valid: true,
        user,
      };
    } catch (error) {
      console.error(error);
      throw new UnauthorizedException('Invalid session');
    }
  }

  async resetPassword(
    userId: string,
    changePasswordDto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    try {
      await this.usersService.changePassword(userId, changePasswordDto);

      return { message: 'Password reset successfully' };
    } catch (error) {
      if (error instanceof Error) {
        console.error('Error occured:', error);
      }
      throw new BadRequestException('Invalid or expired reset token');
    }
  }
}
