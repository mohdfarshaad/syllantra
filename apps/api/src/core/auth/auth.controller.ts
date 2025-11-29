import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterUserDto } from './dto/register-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { CurrentUser } from '../../shared/decorators/current-user.decorator';
import * as client from '@prisma/client';
import { Public } from '@/shared/decorators/public.decorator';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { JwtPayload } from 'jsonwebtoken';
import { JwtService } from '@nestjs/jwt';
import { AuthResponseDto } from './dto/auth-response.dto';
import { UserResponseDto } from '../users/dto/user-response-dto';
import { type Response } from 'express';

@ApiTags('Authentication - Powered by JsonWebTokens')
@Controller('auth')
@ApiBearerAuth('JWT-auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
  ) {}

  @Get('me')
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
    type: UserResponseDto,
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

  @Post('register')
  @Public()
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({
    status: 201,
    description: 'User registered successfully',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'User with this email already exists',
  })
  async register(@Body() registerDto: RegisterUserDto) {
    return {
      statusCode: HttpStatus.CREATED,
      message: 'User registered successfully',
      data: await this.authService.register(registerDto),
    };
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User Web App login' })
  @ApiResponse({
    status: 200,
    description: 'User logged in successfully',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials',
  })
  async loginWeb(
    @Body() loginDto: LoginUserDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const authResult = await this.authService.login(loginDto);

    response.cookie('cohort_session_token', authResult.tokens.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      expires: new Date(Date.now() + 60 * 60 * 1000),
      path: '/',
    });
    return {
      statusCode: HttpStatus.OK,
      message: 'Login successfull',
      data: {
        statusCode: HttpStatus.OK,
        message: 'Login Successfull',
        data: {
          refreshToken: authResult.tokens.refreshToken,
          user: authResult.user,
        },
      },
    };
  }

  @Post('login/mobile')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User Mobile App login  ' })
  @ApiResponse({
    status: 200,
    description: 'User logged in successfully',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials',
  })
  async loginMobile(@Body() loginDto: LoginUserDto) {
    const authResult = await this.authService.login(loginDto);

    return {
      statusCode: HttpStatus.OK,
      message: 'Login successfull',
      data: {
        statusCode: HttpStatus.OK,
        message: 'Login Successfull',
        data: {
          accessToken: authResult.tokens.accessToken,
          refreshToken: authResult.tokens.refreshToken,
          user: authResult.user,
        },
      },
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
  async refreshTokens(
    @Body() refreshTokenDto: RefreshTokenDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const result = await this.jwtService.verifyAsync<JwtPayload>(
      refreshTokenDto.refreshToken,
      {
        secret: process.env.JWT_REFRESH_SECRET,
      },
    );

    const payload = result;

    if (!payload.sub) {
      throw new UnauthorizedException('Invalid Refresh Token');
    }

    const refreshResult = await this.authService.refreshTokens(
      payload.sub,
      refreshTokenDto.refreshToken,
    );

    response.cookie('cohort_session_token', refreshResult.token.accessToken);

    return {
      statusCode: HttpStatus.OK,
      message: 'Token refreshed successfully',
      data: {
        accessToken: refreshResult.token.accessToken,
        refreshResult: refreshResult.token.refreshToken,
        user: refreshResult.user,
      },
    };
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User logout' })
  @ApiResponse({
    status: 200,
    description: 'Logged out successfully',
  })
  async logout(
    @CurrentUser() user: client.User,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.authService.logout(user.id);

    response.clearCookie('cohort_session_token', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });
    return {
      statusCode: HttpStatus.OK,
      message: 'Logged out successfully',
    };
  }
}
