import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterUserDto } from './dto/register-user';
import { LoginUserDto } from './dto/login-user';
import { CreateUserDto } from '@/core/users/dto/create-user.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import * as client from '@prisma/client';
import { Public } from '@/shared/decorators/public.decorator';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtPayload } from 'jsonwebtoken';
import { JwtService } from '@nestjs/jwt';

@ApiTags('Authentication - Powered by JsonWebTokens')
@Controller('auth')
@ApiBearerAuth('JWT-auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
  ) {}

  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({
    status: 201,
    description: 'User registered successfully',
    schema: {
      example: {
        statusCode: 201,
        message: 'User registered successfully',
        data: {
          user: {
            id: '507f1f77bcf86cd799439011',
            email: 'john.doe@example.com',
            name: 'John Doe',
            role: 'TEACHER',
          },
          tokens: {
            accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 409,
    description: 'User with this email already exists',
  })
  async register(@Body() registerDto: RegisterUserDto) {
    const createUserDto: CreateUserDto = {
      ...registerDto,
      isActive: true,
      lastLoginAt: new Date(),
    };
    return {
      statusCode: HttpStatus.CREATED,
      message: 'User registered successfully',
      data: await this.authService.register(createUserDto),
    };
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User login' })
  @ApiResponse({
    status: 200,
    description: 'User logged in successfully',
    schema: {
      example: {
        statusCode: 200,
        message: 'Login successfull',
        data: {
          user: {
            id: '507f1f77bcf86cd799439011',
            email: 'johndoe@example.com',
            firstName: 'John',
            lastName: 'Doe',
            role: 'TEACHER',
            fullName: 'John Doe',
          },
          tokens: {
            accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
            refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
          },
        },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials',
  })
  async login(@Body() loginDto: LoginUserDto) {
    return {
      statusCode: HttpStatus.OK,
      message: 'Login successfull',
      data: await this.authService.login(loginDto),
    };
  }

  @Post('refresh')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({
    status: 200,
    description: 'Token refreshed successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid refresh token',
  })
  async refreshTokens(@Body() refreshTokenDto: RefreshTokenDto) {
    const result = await this.jwtService.verifyAsync<JwtPayload>(
      refreshTokenDto.refreshToken,
      {
        secret: process.env.JWT_REFRESH_SECRET,
      },
    );

    const payload = result;

    if (!payload.sub) {
      throw new UnauthorizedException('');
    }

    return {
      statusCode: HttpStatus.OK,
      message: 'Token refreshed successfully',
      data: await this.authService.refreshTokens(
        payload.sub,
        refreshTokenDto.refreshToken,
      ),
    };
  }

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials',
  })
  getMe(@CurrentUser() user: client.User) {
    return {
      statusCode: HttpStatus.OK,
      message: 'User profile retrieved successfully',
      data: user,
    };
  }

  @Post('Logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User logout' })
  @ApiResponse({
    status: 200,
    description: 'Logged out successfully',
  })
  logout(@CurrentUser() user: client.User) {
    return this.authService.logout(user.id);
  }
}
