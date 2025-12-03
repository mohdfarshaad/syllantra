import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Res,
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

  private setTokenCookie(response: Response, token: string) {
    const oneHourInMs = 60 * 60 * 1000;
    const expiryDate = new Date(Date.now() + oneHourInMs);

    response.cookie('cohort_session_token', token, {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      expires: expiryDate,
      path: '/',
    });
  }

  @Post('register')
  @Public()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new user' })
  @ApiResponse({
    status: 201,
    type: AuthResponseDto,
  })
  async register(@Body() registerDto: RegisterUserDto) {
    return await this.authService.register(registerDto);
  }

  @Post('login')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User Web App login' })
  @ApiResponse({
    status: 200,
    type: AuthResponseDto,
  })
  async loginWeb(
    @Body() loginDto: LoginUserDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const { tokens, user } = await this.authService.login(loginDto);

    this.setTokenCookie(response, tokens.accessToken);
    return {
      user,
      refreshToken: tokens.refreshToken,
    };
  }

  @Post('login/mobile')
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'User Mobile App login' })
  @ApiResponse({
    status: 200,
    type: AuthResponseDto,
  })
  async loginMobile(@Body() loginDto: LoginUserDto) {
    return await this.authService.login(loginDto);
  }

  @Get('me')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({
    status: 200,
    type: UserResponseDto,
  })
  getMe(@CurrentUser() user: client.User) {
    console.log('Current user:', user);
    return user;
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token' })
  @ApiResponse({
    status: 200,
    type: AuthResponseDto,
  })
  async refreshTokens(
    @Body() refreshTokenDto: RefreshTokenDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    const refreshResult = await this.authService.refreshTokens(
      refreshTokenDto.refreshToken,
    );

    this.setTokenCookie(response, refreshResult.accessToken);

    return refreshResult;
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
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/',
    });
    return {
      message: 'Logged out successfully',
    };
  }
}
